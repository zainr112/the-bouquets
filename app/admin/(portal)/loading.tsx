import { BouquetMark } from "@/components/store/BouquetLoader";

export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
      <BouquetMark className="h-20 w-16" />
    </div>
  );
}
