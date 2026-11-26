import { CreateChannelForm } from "@/components/CreateChannelForm";

export const metadata = { title: "Create channel" };

export default function NewChannelPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold">Create your channel</h1>
      <p className="mb-6 text-sm text-[#aaa]">One channel per account. You can edit it later in Studio.</p>
      <CreateChannelForm />
    </div>
  );
}
