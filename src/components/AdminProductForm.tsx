import { useState } from "react";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import { PRODUCT_CATEGORIES, type Product } from "@/lib/store";
import { upsertBackendProduct } from "@/lib/backend-admin";

interface AdminProductFormProps {
  accessToken: string;
  product?: Product | null;
  onSaved: () => void;
  onCancel: () => void;
}

export function AdminProductForm({
  accessToken,
  product,
  onSaved,
  onCancel,
}: AdminProductFormProps) {
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [stock, setStock] = useState(product ? String(product.stock_quantity) : "10");
  const [category, setCategory] = useState(product?.category ?? "Pans");
  const [previewUrl, setPreviewUrl] = useState<string | null>(product?.resolved_image_url ?? null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    toast.success("Photo ready to upload.");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      toast.error("Enter a valid price.");
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      toast.error("Stock must be a whole number.");
      return;
    }
    setSaving(true);
    try {
      await upsertBackendProduct(
        accessToken,
        {
          ...(product?.id ? { id: product.id } : {}),
          name,
          description,
          price: parsedPrice,
          stock_quantity: parsedStock,
          category,
        },
        imageFile,
      );
      toast.success(product ? "Product updated." : "Product added.");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-border bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-semibold text-primary">
          {product ? "Edit Product" : "Add New Product"}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close form"
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Product Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Non-Stick Frying Pan 26cm"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Price (USD) *
          </label>
          <input
            type="number"
            required
            min="0"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="45.00"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Stock Quantity *
          </label>
          <input
            type="number"
            required
            min="0"
            step="1"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">Description</label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Material, dimensions, and care details"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Preview"
            className="h-16 w-20 rounded border border-border object-cover"
          />
        )}
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-secondary px-3.5 py-2 text-xs font-medium hover:bg-accent">
          <Upload className="h-4 w-4 text-primary" />
          <span>{imageFile ? "Change Product Photo" : "Upload Product Photo"}</span>
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-border px-4 py-2 text-xs font-medium hover:bg-secondary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving..." : product ? "Save Changes" : "Add Product"}
        </button>
      </div>
    </form>
  );
}
