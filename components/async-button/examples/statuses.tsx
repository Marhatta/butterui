import { AsyncButton } from "@/components/async-button/async-button";

export default function AsyncButtonStatuses() {
  return (
    <>
      <AsyncButton status="idle">Save</AsyncButton>
      <AsyncButton status="pending">Save</AsyncButton>
      <AsyncButton status="success">Save</AsyncButton>
      <AsyncButton status="error">Save</AsyncButton>
    </>
  );
}
