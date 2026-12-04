import { deliveryAreas, getSettings } from "@/lib/settings";
import Checkout from "./Checkout";

export const metadata = { title: "Checkout" };

export default async function Page() {
  const s = await getSettings();
  return <Checkout areas={deliveryAreas(s)} whatsapp={s.whatsapp} />;
}
