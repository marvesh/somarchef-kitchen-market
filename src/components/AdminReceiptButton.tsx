import { useState } from "react";
import { FileText, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { getOrderReceipt } from "@/lib/store.functions";
export function AdminReceiptButton({ orderId, path }: { orderId: string; path: string }) {
 const [url, setUrl] = useState<string | null>(null); const [loading, setLoading] = useState(false);
 async function open() { setLoading(true); try { const result=await getOrderReceipt({ data: { orderId } }); setUrl(result.url); } catch (error) { toast.error(error instanceof Error ? error.message : "Could not open receipt."); } finally { setLoading(false); } }
 return <><Button variant="outline" size="sm" onClick={open} disabled={loading}><FileText/>{loading ? "Opening…" : "View payment receipt"}</Button><Dialog open={Boolean(url)} onOpenChange={value => { if (!value) setUrl(null); }}><DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto"><DialogTitle>Payment receipt</DialogTitle><DialogDescription>Review the receipt before confirming payment. Access expires after five minutes.</DialogDescription>{url && (path.endsWith(".pdf") ? <iframe title="Payment receipt PDF" src={url} className="h-[50dvh] w-full rounded border border-border"/> : <img src={url} alt="Submitted payment receipt" className="max-h-[55dvh] w-full object-contain"/>)}{url && <Button asChild variant="outline"><a href={url} target="_blank" rel="noopener noreferrer">Open receipt<ExternalLink/></a></Button>}</DialogContent></Dialog></>;
}
