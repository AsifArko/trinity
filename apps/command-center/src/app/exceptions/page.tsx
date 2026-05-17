import { Header } from "@/components/shell/header";
import { ExceptionList } from "@/components/exceptions/exception-list";
import { getTrinityState } from "@/lib/store";

export default async function ExceptionsPage() {
  const { exceptions } = await getTrinityState();

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        title="Exceptions"
        subtitle="Rare decisions that need your approval"
      />
      <ExceptionList initial={exceptions} />
    </div>
  );
}
