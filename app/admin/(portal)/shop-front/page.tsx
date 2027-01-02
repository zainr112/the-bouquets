import { getSettings } from "@/lib/settings";
import { PageHead } from "@/components/admin/ui";
import { requireOwner } from "@/lib/auth";
import { saveShopFront } from "../../actions";

export const metadata = { title: "Shop front" };

const LOOKS = [
  { value: "classic", label: "Classic", note: "The vintage shop front with bougainvillea over the door.", img: "/street-previews/classic.jpg" },
  { value: "gulberg", label: "Gulberg", note: "The shop on a busy M.M. Alam Road: traffic, people, the chai khana and a phool wala.", img: "/street-previews/gulberg.jpg" },
];
const TIMES = [
  { value: "auto", label: "Follow the clock", note: "Morning, evening and night as they happen in Lahore" },
  { value: "morning", label: "Always morning" },
  { value: "evening", label: "Always evening" },
  { value: "night", label: "Always night" },
];
const WEATHERS = [
  { value: "auto", label: "Live Lahore weather", note: "Rain when it rains, fog on smoggy winter days" },
  { value: "clear", label: "Always clear" },
  { value: "cloudy", label: "Cloudy" },
  { value: "rain", label: "Rain" },
  { value: "fog", label: "Fog" },
];

function Choice({ name, value, current, label, note }: { name: string; value: string; current: string; label: string; note?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-forest-900/10 px-4 py-3 transition has-[:checked]:border-forest-700 has-[:checked]:bg-forest-900/[.04]">
      <input type="radio" name={name} value={value} defaultChecked={current === value} className="mt-1 accent-forest-700" />
      <span><span className="block text-[14px] font-medium">{label}</span>{note && <span className="block text-xs text-forest-900/50">{note}</span>}</span>
    </label>
  );
}

export default async function ShopFrontPage() {
  await requireOwner();
  const s = await getSettings();
  return (
    <>
      <PageHead title="Shop front" sub="Choose the street customers walk in from on the home page. Change it whenever you like." />
      <form action={saveShopFront} className="max-w-4xl space-y-6">
        <section className="card p-6">
          <h2 className="mb-4 font-serif text-xl">Street</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {LOOKS.map((l) => (
              <label key={l.value} className="group cursor-pointer overflow-hidden rounded-2xl border-2 border-forest-900/10 transition has-[:checked]:border-forest-700 has-[:checked]:shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.img} alt={`${l.label} street`} className="aspect-[16/10] w-full object-cover" loading="lazy" />
                <span className="flex items-start gap-3 p-4">
                  <input type="radio" name="shopLook" value={l.value} defaultChecked={(s.shopLook || "classic") === l.value} className="mt-1 accent-forest-700" />
                  <span><span className="block font-medium">{l.label}</span><span className="block text-xs text-forest-900/50">{l.note}</span></span>
                </span>
              </label>
            ))}
          </div>
        </section>
        <div className="grid gap-6 sm:grid-cols-2">
          <section className="card space-y-2 p-6">
            <h2 className="mb-2 font-serif text-xl">Time of day</h2>
            {TIMES.map((t) => <Choice key={t.value} name="streetTime" current={s.streetTime || "auto"} {...t} />)}
          </section>
          <section className="card space-y-2 p-6">
            <h2 className="mb-2 font-serif text-xl">Weather</h2>
            {WEATHERS.map((w) => <Choice key={w.value} name="streetWeather" current={s.streetWeather || "auto"} {...w} />)}
            <p className="pt-1 text-xs text-forest-900/45">Weather and moving traffic show on the Gulberg street.</p>
          </section>
        </div>
        <button className="btn-primary">Save shop front</button>
      </form>
    </>
  );
}
