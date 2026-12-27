import { FREE_SHIPPING_FROM, roundMoney } from "../../../shared/pricing";
import { formatMoney } from "../../lib/format";

const Row = ({ label, children, className = "" }) => (
  <div className={`flex justify-between gap-4 text-sm ${className}`}>
    <dt className="muted">{label}</dt>
    <dd className="font-semibold text-gray-900 dark:text-white">{children}</dd>
  </div>
);

export default function OrderSummary({ summary }) {
  const missing = roundMoney(FREE_SHIPPING_FROM - summary.goods);
  return (
    <div>
      <dl className="space-y-3">
        <Row label="Ara toplam">{formatMoney(summary.goods)}</Row>
        <Row label="Kargo">{summary.shipping ? formatMoney(summary.shipping) : "Ücretsiz"}</Row>
        {summary.bonusUsed > 0 && <Row label="Kullanılan bonus">−{formatMoney(summary.bonusUsed)}</Row>}
        <div className="flex items-end justify-between gap-4 border-t border-gray-200 pt-4 dark:border-gray-800">
          <dt className="font-bold">Toplam</dt>
          <dd className="text-2xl font-black tracking-tight text-gray-900 dark:text-white">{formatMoney(summary.total)}</dd>
        </div>
      </dl>
      <p className="muted mt-3 text-xs leading-relaxed">
        {summary.shipping > 0 && `${formatMoney(missing)} daha eklersen kargo ücretsiz. `}
        {summary.bonusEarned > 0 && `Teslimattan sonra hesabına ${formatMoney(summary.bonusEarned)} bonus eklenir.`}
      </p>
    </div>
  );
}
