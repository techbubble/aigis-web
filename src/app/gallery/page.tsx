import { redirect } from "next/navigation";

// The gallery lives on the home page now.
export default function GalleryPage() {
  redirect("/#gallery");
}
