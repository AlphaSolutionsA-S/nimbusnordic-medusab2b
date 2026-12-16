"use client"

import { isAdyen, isManual, isPaypal, isStripeLike } from "@/lib/constants"
import { createCartApproval, placeOrder } from "@/lib/data/cart"
import { useCustomerErrorMessage } from "@/lib/hooks/use-customer-error-message"
import { logCustomerError } from "@/lib/util/customer-error"
import ErrorMessage from "@/modules/checkout/components/error-message"
import Button from "@/modules/common/components/button"
import Spinner from "@/modules/common/icons/spinner"
import { B2BCart } from "@/types"
import { ApprovalStatusType } from "@/types/approval"
import { Container, Text, toast } from "@medusajs/ui"
import { useTranslations } from "next-intl"
import { OnApproveActions, OnApproveData } from "@paypal/paypal-js"
import { PayPalButtons, usePayPalScriptReducer } from "@paypal/react-paypal-js"
import { useElements, useStripe } from "@stripe/react-stripe-js"
import { useParams } from "next/navigation"
import React, { useState } from "react"
import AdyenPaymentButton from "./adyen-payment-button"

type PaymentButtonProps = {
  cart: B2BCart
  "data-testid": string
}

const completeCart = async (cart: B2BCart) => {
  const response = await placeOrder(cart.id).catch((err) => {
    if (!err.message.includes("NEXT_REDIRECT")) {
      throw new Error(err)
    }
  })

  if (response?.type === "cart") {
    throw new Error(response.error.message)
  }
}

const PaymentButton: React.FC<PaymentButtonProps> = ({
  cart,
  "data-testid": dataTestId,
}) => {
  const t = useTranslations("Checkout.paymentButton")
  const notReady =
    !cart ||
    !cart.shipping_address ||
    !cart.billing_address ||
    !cart.email ||
    (cart.shipping_methods?.length ?? 0) < 1

  const { requires_admin_approval, requires_sales_manager_approval } =
    cart.company?.approval_settings || {}

  const requiresApproval =
    requires_admin_approval || requires_sales_manager_approval

  const cartApprovalStatus = cart?.approval_status?.status

  // TODO: Add this once gift cards are implemented
  // const paidByGiftcard =
  //   cart?.gift_cards && cart?.gift_cards?.length > 0 && cart?.total === 0

  // if (paidByGiftcard) {
  //   return <GiftCardPaymentButton />
  // }

  if (requiresApproval && cartApprovalStatus !== ApprovalStatusType.APPROVED) {
    return <RequestApprovalButton cart={cart} notReady={notReady} />
  }

  const paymentSession = cart.payment_collection?.payment_sessions?.[0]

  switch (true) {
    case isStripeLike(paymentSession?.provider_id):
      return (
        <StripePaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    case isAdyen(paymentSession?.provider_id):
      return (
        <AdyenPaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    case isManual(paymentSession?.provider_id):
      return (
        <ManualTestPaymentButton
          notReady={notReady}
          data-testid={dataTestId}
          cart={cart}
        />
      )
    case isPaypal(paymentSession?.provider_id):
      return (
        <PayPalPaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    default:
      return <Button disabled>{t("selectPaymentMethodLabel")}</Button>
  }
}

const RequestApprovalButton = ({
  cart,
  notReady,
}: {
  cart: B2BCart
  notReady: boolean
}) => {
  const t = useTranslations("Checkout.paymentButton")
  const toCustomerMessage = useCustomerErrorMessage()
  const [submitting, setSubmitting] = useState(false)

  const { requires_admin_approval, requires_sales_manager_approval } =
    cart.company?.approval_settings || {}

  const cartApprovalStatus = cart?.approval_status?.status

  const isPendingAdminApproval =
    cartApprovalStatus === ApprovalStatusType.PENDING

  const createApproval = async () => {
    setSubmitting(true)

    await createCartApproval(cart.id, cart.customer!.id).catch((err) => {
      toast.error(toCustomerMessage(err, "checkout.request-approval"))
    })

    setSubmitting(false)
  }

  return (
    <>
      <Container className="flex flex-col gap-y-2">
        <Text className="text-neutral-700-950 text-xs text-center">
          {requires_admin_approval && requires_sales_manager_approval
            ? t("approvalRequiredBoth")
            : requires_admin_approval
            ? t("approvalRequiredAdmin")
            : t("approvalRequiredSalesManager")}
        </Text>
        <Button
          className="w-full h-10 rounded-full shadow-none"
          disabled={notReady || isPendingAdminApproval}
          onClick={createApproval}
          isLoading={submitting}
        >
          {isPendingAdminApproval
            ? t("approvalRequestedLabel")
            : t("requestApprovalLabel")}
        </Button>
      </Container>
    </>
  )
}

const GiftCardPaymentButton = ({ cart }: { cart: B2BCart }) => {
  const t = useTranslations("Checkout.paymentButton")
  const [submitting, setSubmitting] = useState(false)

  const handleOrder = async () => {
    setSubmitting(true)
    await completeCart(cart)
  }

  return (
    <Button
      onClick={handleOrder}
      isLoading={submitting}
      data-testid="submit-order-button"
    >
      {t("placeOrderLabel")}
    </Button>
  )
}

const StripePaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}: {
  cart: B2BCart
  notReady: boolean
  "data-testid"?: string
}) => {
  const t = useTranslations("Checkout.paymentButton")
  const toCustomerMessage = useCustomerErrorMessage()
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await completeCart(cart)
      .catch((err) => {
        setErrorMessage(toCustomerMessage(err, "checkout.stripe-complete"))
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const stripe = useStripe()
  const elements = useElements()
  const { countryCode } = useParams()

  const disabled = !stripe || !elements ? true : false

  const handlePayment = async () => {
    setSubmitting(true)

    if (!stripe || !elements || !cart) {
      setSubmitting(false)
      return
    }

    await stripe
      .confirmPayment({
        elements,
        confirmParams: {
          // Methods that leave the site, such as iDEAL or Klarna, return the customer here to place the order.
          return_url: `${window.location.origin}/api/payment-return?cart_id=${cart.id}&country_code=${countryCode}`,
          payment_method_data: {
            billing_details: {
              name:
                cart.billing_address?.first_name +
                " " +
                cart.billing_address?.last_name,
              address: {
                city: cart.billing_address?.city ?? undefined,
                country: cart.billing_address?.country_code ?? undefined,
                line1: cart.billing_address?.address_1 ?? undefined,
                line2: cart.billing_address?.address_2 ?? undefined,
                postal_code: cart.billing_address?.postal_code ?? undefined,
                state: cart.billing_address?.province ?? undefined,
              },
              email: cart.email,
              phone: cart.billing_address?.phone ?? undefined,
            },
          },
        },
        redirect: "if_required",
      })
      .then(({ error, paymentIntent }) => {
        if (error) {
          const pi = error.payment_intent

          if (
            (pi && pi.status === "requires_capture") ||
            (pi && pi.status === "succeeded")
          ) {
            onPaymentCompleted()
          }

          if (error.type === "card_error" || error.type === "validation_error") {
            logCustomerError("checkout.stripe-confirm", error.message)
            setErrorMessage(t("paymentDeclinedMessage"))
          } else {
            // toCustomerMessage logs as well
            setErrorMessage(toCustomerMessage(error.message, "checkout.stripe-confirm"))
          }
          return
        }

        if (
          (paymentIntent && paymentIntent.status === "requires_capture") ||
          paymentIntent.status === "succeeded"
        ) {
          return onPaymentCompleted()
        }

        return
      })
      .catch((error) => {
        setErrorMessage(toCustomerMessage(error, "checkout.stripe-confirm"))
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  return (
    <>
      <Button
        className="w-full"
        disabled={disabled || notReady}
        onClick={handlePayment}
        size="large"
        isLoading={submitting}
        data-testid={dataTestId}
      >
        {t("placeOrderLabel")}
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="stripe-payment-error-message"
      />
    </>
  )
}

const PayPalPaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}: {
  cart: B2BCart
  notReady: boolean
  "data-testid"?: string
}) => {
  const toCustomerMessage = useCustomerErrorMessage()
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await completeCart(cart)
      .catch((err) => {
        setErrorMessage(toCustomerMessage(err, "checkout.paypal-complete"))
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const session = cart.payment_collection?.payment_sessions?.find(
    (s) => s.status === "pending"
  )

  const handlePayment = async (
    _data: OnApproveData,
    actions: OnApproveActions
  ) => {
    actions?.order
      ?.authorize()
      .then((authorization) => {
        if (authorization.status !== "COMPLETED") {
          setErrorMessage(
            toCustomerMessage(
              new Error(`PayPal authorization status: ${authorization.status}`),
              "checkout.paypal-authorize"
            )
          )
          return
        }
        onPaymentCompleted()
      })
      .catch((err) => {
        setErrorMessage(toCustomerMessage(err, "checkout.paypal-authorize"))
        setSubmitting(false)
      })
  }

  const [{ isPending, isResolved }] = usePayPalScriptReducer()

  if (isPending) {
    return <Spinner />
  }

  if (isResolved) {
    return (
      <>
        <PayPalButtons
          style={{ layout: "horizontal" }}
          createOrder={async () => session?.data.id as string}
          onApprove={handlePayment}
          disabled={notReady || submitting || isPending}
          data-testid={dataTestId}
        />
        <ErrorMessage
          error={errorMessage}
          data-testid="paypal-payment-error-message"
        />
      </>
    )
  }
}

const ManualTestPaymentButton = ({
  notReady,
  cart,
}: {
  notReady: boolean
  cart: B2BCart
}) => {
  const t = useTranslations("Checkout.paymentButton")
  const toCustomerMessage = useCustomerErrorMessage()
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await completeCart(cart)
      .catch((err) => {
        setErrorMessage(toCustomerMessage(err, "checkout.manual-complete"))
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const handlePayment = () => {
    setSubmitting(true)

    onPaymentCompleted()
  }

  return (
    <>
      <Button
        className="w-full"
        disabled={notReady}
        isLoading={submitting}
        onClick={handlePayment}
        size="large"
        data-testid="submit-order-button"
      >
        {t("placeOrderLabel")}
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="manual-payment-error-message"
      />
    </>
  )
}

export default PaymentButton
