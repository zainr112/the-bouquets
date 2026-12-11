import { deliveryFee, getSettings, DELIVERY_NOTE } from "@/lib/settings";
import { earliestDate, parseCutoff, payOptions, promiseLine } from "@/lib/order-options";
import Checkout from "./Checkout";

export const metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function Page() {
  const s = await getSettings();
  const cutoff = parseCutoff(s.sameDayCutoff);
  return <Checkout fee={deliveryFee(s)} note={DELIVERY_NOTE} pay={payOptions(s)} earliest={earliestDate(cutoff)} promise={promiseLine(cutoff)} />;
}
