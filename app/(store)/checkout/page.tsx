import { deliveryFee, getSettings, DELIVERY_NOTE } from "@/lib/settings";
import Checkout from "./Checkout";

export const metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function Page() {
  const s = await getSettings();
  return <Checkout fee={deliveryFee(s)} note={DELIVERY_NOTE} />;
}
