import { AsyncButton } from "@/components/async-button/async-button";

export default function AsyncButtonLabels() {
  return (
    <>
      <AsyncButton status="pending" pendingLabel="Saving">
        Save
      </AsyncButton>
      <AsyncButton status="success" successLabel="Saved">
        Save
      </AsyncButton>
      <AsyncButton status="error" errorLabel="Try again">
        Save
      </AsyncButton>
    </>
  );
}
