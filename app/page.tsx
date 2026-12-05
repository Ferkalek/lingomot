import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { t } from "@/lib/i18n";

export default function DecksPage() {
  return (
    <Container>
      <PageHeader title={t.nav.decks} />
    </Container>
  );
}
