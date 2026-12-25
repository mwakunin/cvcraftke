import { Text } from "@react-email/components";
import { EmailButton, EmailLayout, text } from "./layout";

interface DeleteAccountEmailProps {
  name: string;
  confirmUrl: string;
}

export function DeleteAccountEmail({
  name,
  confirmUrl,
}: DeleteAccountEmailProps) {
  return (
    <EmailLayout
      preview="The link works for 24 hours"
      heading="Delete your CVCraft account?"
    >
      <Text style={text}>Hi {name},</Text>
      <Text style={text}>
        Someone signed in to your account asked to delete it. That removes your
        CVs, cover letters, and portfolio sites for good, along with any Premium
        time or CV unlocks you have left.
      </Text>
      <EmailButton href={confirmUrl} colour="#dc2626">
        Continue to delete
      </EmailButton>
      <Text style={text}>
        Open the link in the browser where you are signed in. It works for 24
        hours.
      </Text>
      <Text style={text}>
        If this wasn&apos;t you, don&apos;t open the link. Your account stays as
        it is, but change your password.
      </Text>
    </EmailLayout>
  );
}
