import { PageHead } from "@/components/admin/ui";
import AccountForm from "@/components/admin/AccountForm";

export default function NewAccount() {
  return (<><PageHead title="Add a bakery" /><div className="card max-w-3xl p-6"><AccountForm /></div></>);
}
