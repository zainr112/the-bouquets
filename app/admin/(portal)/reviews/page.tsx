import Link from "next/link";
import { Star } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { PageHead, Empty } from "@/components/admin/ui";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { saveReview, toggleReview, deleteReview, addCustomerPhotos, toggleCustomerPhoto, deleteCustomerPhoto } from "../../actions";
import PhotoUpload from "@/components/admin/PhotoUpload";

export default async function Reviews() {
  const [reviews, s, photos] = await Promise.all([
    db.review.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
    getSettings(),
    db.customerPhoto.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
  ]);
  return (
    <>
      <PageHead title="Reviews" sub="Copy your favourite Google Maps reviews here. Visible ones show on the home page.">
        <Link href="/admin/settings" className="btn-ghost">Google rating & link</Link>
      </PageHead>
      {!s.googleReviewsUrl && (
        <p className="mb-6 rounded-xl bg-blush-200 px-4 py-3 text-sm">
          Add your Google Maps link, star rating and review count in <Link href="/admin/settings" className="underline">Settings</Link> so customers can read them all on Google.
        </p>
      )}
      <form action={saveReview} className="card mb-6 grid gap-3 p-5 md:grid-cols-[1fr_110px_160px_90px]">
        <div><label className="label">Customer name *</label><input name="name" required className="field" placeholder="As shown on Google" /></div>
        <div><label className="label">Stars</label><select name="rating" defaultValue="5" className="field">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}</select></div>
        <div><label className="label">When</label><input name="when" className="field" placeholder="e.g. March 2026" /></div>
        <div><label className="label">Order</label><input name="sortOrder" type="number" defaultValue={reviews.length} className="field" /></div>
        <div className="md:col-span-4"><label className="label">Review text *</label><textarea name="text" required rows={3} className="field" placeholder="Paste the review exactly as written" /></div>
        <div className="md:col-span-4"><button className="btn-primary">Add review</button></div>
      </form>
      <div className="card divide-y divide-forest-900/5">
        {reviews.length === 0 ? <Empty>No reviews yet. The reviews section stays hidden on the website until you add one.</Empty> : reviews.map((r) => (
          <div key={r.id} className={`flex flex-col gap-3 p-5 md:flex-row md:items-start ${r.visible ? "" : "opacity-50"}`}>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{r.name}</span>
                <span className="flex text-gold-500">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}</span>
                {r.when && <span className="text-xs text-forest-900/45">{r.when}</span>}
              </div>
              <p className="mt-1.5 text-sm text-forest-900/70">{r.text}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <form action={toggleReview.bind(null, r.id)}><button className="btn-ghost py-2 text-xs">{r.visible ? "Hide" : "Show"}</button></form>
              <form action={deleteReview.bind(null, r.id)}><ConfirmButton message="Delete this review?" className="btn py-2 text-xs text-rose-700 hover:bg-blush-200">Delete</ConfirmButton></form>
            </div>
          </div>
        ))}
      </div>
      <div className="card mt-8 p-5">
        <h2 className="font-display text-2xl">Happy customers wall</h2>
        <p className="mt-1 mb-4 text-sm text-forest-900/55">Photos of deliveries and happy faces. They show as little polaroids with the reviews. Photos are shrunk before upload to save space. Only add photos the customer is happy to share.</p>
        <PhotoUpload action={addCustomerPhotos} />
        {photos.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {photos.map((p) => (
              <div key={p.id} className={`rounded-xl border border-forest-900/10 bg-cream-50 p-2 ${p.visible ? "" : "opacity-50"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.caption || "Customer photo"} className="aspect-square w-full rounded-lg object-cover" />
                {p.caption && <div className="mt-1.5 truncate text-xs">{p.caption}</div>}
                <div className="mt-2 flex gap-1">
                  <form action={toggleCustomerPhoto.bind(null, p.id)}><button className="btn-ghost px-2 py-1 text-xs">{p.visible ? "Hide" : "Show"}</button></form>
                  <form action={deleteCustomerPhoto.bind(null, p.id)}><ConfirmButton message="Delete this photo?" className="btn px-2 py-1 text-xs text-rose-700 hover:bg-blush-200">Delete</ConfirmButton></form>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
