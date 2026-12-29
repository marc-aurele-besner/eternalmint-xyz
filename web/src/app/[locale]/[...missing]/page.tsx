import { notFound } from "next/navigation";

/** Any address without a page, so the 404 comes in the visitor's language. */
export default function MissingPage() {
  notFound();
}
