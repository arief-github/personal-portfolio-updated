import { notFound } from "next/navigation";
import { PROFILE_BODY, PROFILE_FIELDS, PROFILE_PATH } from "@/admin/collections";
import { formValues, listImages, openVault, readNote } from "@/admin/vault";
import { ProfileForm } from "@/components/admin/forms";
import { AdminPage } from "@/components/admin/admin-page";

export default async function ProfilePage() {
  const { token, vault } = await openVault();
  const note = await readNote(token, vault, PROFILE_PATH);
  if (!note) notFound();

  return (
    <AdminPage title="Profil">
      <ProfileForm
        key={note.sha}
        sha={note.sha}
        fields={PROFILE_FIELDS}
        body={PROFILE_BODY}
        values={formValues(PROFILE_FIELDS, note)}
        images={listImages(vault)}
        backHref="/admin"
      />
    </AdminPage>
  );
}
