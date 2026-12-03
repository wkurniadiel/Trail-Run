"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

type CategoryOption = {
  id: string;
  name: string;
  slug: string;
  type: "PECINTA_ALAM" | "RUNNING" | "REGIONAL";
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  forums: Array<{
    id: string;
    name: string;
    slug: string;
    description: string;
    segment: "PECINTA_ALAM" | "RUNNING";
  }>;
};

export function ForumManager({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(
    event: FormEvent<HTMLFormElement>,
    endpoint: string,
    method = "POST",
  ) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const payload: Record<string, FormDataEntryValue | boolean> =
      Object.fromEntries(form.entries());
    if ("isActive" in payload) payload.isActive = payload.isActive === "true";
    const response = await fetch(endpoint, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result: { error?: { message?: string } } = await response.json();
    setPending(false);
    if (!response.ok)
      return setMessage(result.error?.message ?? "Data gagal disimpan.");
    setMessage("Data berhasil disimpan.");
    if (method === "POST") event.currentTarget.reset();
    router.refresh();
  }

  async function remove(endpoint: string) {
    if (!window.confirm("Hapus data ini? Tindakan ini tidak dapat dibatalkan."))
      return;
    setPending(true);
    const response = await fetch(endpoint, { method: "DELETE" });
    const result: { error?: { message?: string } } | null =
      response.status === 204 ? null : await response.json();
    setPending(false);
    setMessage(
      response.ok
        ? "Data berhasil dihapus."
        : (result?.error?.message ?? "Data gagal dihapus."),
    );
    if (response.ok) router.refresh();
  }

  const inputClass =
    "min-h-11 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form
        className="space-y-4 rounded-3xl border bg-card p-6"
        onSubmit={(event) => submit(event, "/api/v1/admin/categories")}
      >
        <div>
          <h2 className="text-lg font-bold">Tambah kategori</h2>
          <p className="text-sm text-muted-foreground">
            Kelompok utama forum platform.
          </p>
        </div>
        <label className="block text-sm font-semibold">
          Nama
          <input
            className={`${inputClass} mt-1`}
            name="name"
            required
            minLength={3}
          />
        </label>
        <label className="block text-sm font-semibold">
          Slug
          <input
            className={`${inputClass} mt-1`}
            name="slug"
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            required
          />
        </label>
        <label className="block text-sm font-semibold">
          Jenis
          <select className={`${inputClass} mt-1`} name="type">
            <option value="PECINTA_ALAM">Pecinta Alam</option>
            <option value="RUNNING">Running</option>
            <option value="REGIONAL">Regional</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Deskripsi
          <textarea
            className="mt-1 min-h-24 w-full rounded-xl border bg-background p-3 text-sm"
            name="description"
          />
        </label>
        <input name="sortOrder" type="hidden" value="0" />
        <Button disabled={pending}>
          <Plus className="size-4" />
          Tambah kategori
        </Button>
      </form>
      <form
        className="space-y-4 rounded-3xl border bg-card p-6"
        onSubmit={(event) => submit(event, "/api/v1/admin/forums")}
      >
        <div>
          <h2 className="text-lg font-bold">Tambah forum</h2>
          <p className="text-sm text-muted-foreground">
            Ruang diskusi di dalam kategori.
          </p>
        </div>
        <label className="block text-sm font-semibold">
          Kategori
          <select className={`${inputClass} mt-1`} name="categoryId" required>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Nama
          <input
            className={`${inputClass} mt-1`}
            name="name"
            required
            minLength={3}
          />
        </label>
        <label className="block text-sm font-semibold">
          Slug
          <input className={`${inputClass} mt-1`} name="slug" required />
        </label>
        <label className="block text-sm font-semibold">
          Segmen
          <select className={`${inputClass} mt-1`} name="segment">
            <option value="PECINTA_ALAM">Pecinta Alam</option>
            <option value="RUNNING">Running</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Deskripsi
          <textarea
            className="mt-1 min-h-24 w-full rounded-xl border bg-background p-3 text-sm"
            name="description"
            required
            minLength={10}
          />
        </label>
        <Button disabled={pending}>
          <Plus className="size-4" />
          Tambah forum
        </Button>
      </form>
      {message && (
        <p
          aria-live="polite"
          className="rounded-xl bg-muted p-4 text-sm font-semibold lg:col-span-2"
        >
          {message}
        </p>
      )}
      <section className="space-y-4 lg:col-span-2">
        <h2 className="text-xl font-extrabold">Edit struktur</h2>
        {categories.map((category) => (
          <details className="rounded-2xl border bg-card p-5" key={category.id}>
            <summary className="cursor-pointer font-bold">
              {category.name} ({category.forums.length} forum)
            </summary>
            <form
              className="mt-5 grid gap-3 md:grid-cols-6"
              onSubmit={(event) =>
                submit(
                  event,
                  `/api/v1/admin/categories/${category.id}`,
                  "PATCH",
                )
              }
            >
              <input
                className={inputClass}
                defaultValue={category.name}
                name="name"
                required
              />
              <input
                className={inputClass}
                defaultValue={category.slug}
                name="slug"
                required
              />
              <select
                className={inputClass}
                defaultValue={category.type}
                name="type"
              >
                <option value="PECINTA_ALAM">Pecinta Alam</option>
                <option value="RUNNING">Running</option>
                <option value="REGIONAL">Regional</option>
              </select>
              <input
                className={inputClass}
                defaultValue={category.sortOrder}
                min="0"
                name="sortOrder"
                type="number"
              />
              <select
                className={inputClass}
                defaultValue={String(category.isActive)}
                name="isActive"
              >
                <option value="true">Aktif</option>
                <option value="false">Nonaktif</option>
              </select>
              <div className="flex gap-2">
                <Button disabled={pending} type="submit">
                  <Save className="size-4" /> Simpan
                </Button>
                <Button
                  disabled={pending}
                  onClick={() =>
                    remove(`/api/v1/admin/categories/${category.id}`)
                  }
                  type="button"
                  variant="outline"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
              <textarea
                className="min-h-20 rounded-xl border bg-background p-3 text-sm md:col-span-6"
                defaultValue={category.description ?? ""}
                name="description"
              />
            </form>
            <div className="mt-5 space-y-3 border-t pt-5">
              {category.forums.map((forum) => (
                <form
                  className="grid gap-3 md:grid-cols-6"
                  key={forum.id}
                  onSubmit={(event) =>
                    submit(event, `/api/v1/admin/forums/${forum.id}`, "PATCH")
                  }
                >
                  <input name="categoryId" type="hidden" value={category.id} />
                  <input
                    className={inputClass}
                    defaultValue={forum.name}
                    name="name"
                    required
                  />
                  <input
                    className={inputClass}
                    defaultValue={forum.slug}
                    name="slug"
                    required
                  />
                  <select
                    className={inputClass}
                    defaultValue={forum.segment}
                    name="segment"
                  >
                    <option value="PECINTA_ALAM">Pecinta Alam</option>
                    <option value="RUNNING">Running</option>
                  </select>
                  <input
                    className={`${inputClass} md:col-span-2`}
                    defaultValue={forum.description}
                    name="description"
                    required
                  />
                  <div className="flex gap-2">
                    <Button disabled={pending} type="submit">
                      <Save className="size-4" />
                    </Button>
                    <Button
                      disabled={pending}
                      onClick={() => remove(`/api/v1/admin/forums/${forum.id}`)}
                      type="button"
                      variant="outline"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </form>
              ))}
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}
