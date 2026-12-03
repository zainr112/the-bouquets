import { getSettings } from "@/lib/settings";
import Checkout from "./Checkout";

export const metadata = { title: "Checkout" };

export default async function Page() {
  const s = await getSettings();
  return <Checkout deliveryFee={Number(s.deliveryFee) || 0} freeOver={Number(s.freeDeliveryOver) || 0} />;
}
