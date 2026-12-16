import { Container, Heading, Text } from "@medusajs/ui"

import { getPaymentInfo, isStripeLike } from "@/lib/constants"
import Divider from "@/modules/common/components/divider"
import { getFormattingLocale } from "@/lib/i18n/formatting-locale"
import { convertToLocale } from "@/lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { getLocale, getTranslations } from "next-intl/server"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

const PaymentDetails = async ({ order }: PaymentDetailsProps) => {
  const t = await getTranslations("Order.paymentDetails")
  const tPaymentMethods = await getTranslations("Common.paymentMethods")
  const locale = await getLocale()
  const payment = order.payment_collections?.[0].payments?.[0]

  return (
    <div>
      <Heading level="h2" className="flex flex-row text-3xl-regular my-6">
        {t("heading")}
      </Heading>
      <div>
        {payment && (
          <div className="flex items-start gap-x-1 w-full">
            <div className="flex flex-col w-1/3">
              <Text className="txt-medium-plus text-ui-fg-base mb-1">
                {t("paymentMethodLabel")}
              </Text>
              <Text
                className="txt-medium text-ui-fg-subtle"
                data-testid="payment-method"
              >
                {getPaymentInfo(payment.provider_id)
                  ? tPaymentMethods(getPaymentInfo(payment.provider_id)!.titleKey)
                  : payment.provider_id}
              </Text>
            </div>
            <div className="flex flex-col w-2/3">
              <Text className="txt-medium-plus text-ui-fg-base mb-1">
                {t("paymentDetailsLabel")}
              </Text>
              <div className="flex gap-2 txt-medium text-ui-fg-subtle items-center">
                <Container className="flex items-center h-7 w-fit p-2 bg-ui-button-neutral-hover">
                  {getPaymentInfo(payment.provider_id)?.icon}
                </Container>
                <Text data-testid="payment-amount">
                  {isStripeLike(payment.provider_id) && payment.data?.card_last4
                    ? t("maskedCardNumber", {
                        last4: String(payment.data.card_last4),
                      })
                    : t("paidAtMessage", {
                        amount: convertToLocale({
                          amount: payment.amount,
                          currency_code: order.currency_code,
                          locale,
                        }),
                        date: new Date(
                          payment.created_at ?? ""
                        ).toLocaleString(getFormattingLocale(locale)),
                      })}
                </Text>
              </div>
            </div>
          </div>
        )}
      </div>

      <Divider className="mt-8" />
    </div>
  )
}

export default PaymentDetails
