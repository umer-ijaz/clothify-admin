"use client"

import * as React from "react"
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore"
import { db } from "../firebase/config"

import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import {
  Table, TableBody, TableCaption, TableCell,
  TableHead, TableHeader, TableRow
} from "../components/ui/table"
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle
} from "../components/ui/dialog"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "../components/ui/alert-dialog"
import { Badge } from "../components/ui/badge"
import { Separator } from "../components/ui/separator"
import { cn } from "../../lib/utils"
import { Plus, Trash2, Pencil, Save, X, Loader2, Search } from 'lucide-react'

export default function PromoManager() {
  const emptyRow = { code: "", supplierId: "", supplierName: "", discount: "", expiryDate: "", noOfTimes: "" }

  const [rows, setRows] = React.useState([{ ...emptyRow }])
  const [items, setItems] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [edit, setEdit] = React.useState(null)
  const [deleteTarget, setDeleteTarget] = React.useState(null)

  React.useEffect(() => {
    const q = query(collection(db, "promocodes"), orderBy("createdAt", "desc"))
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      setItems(data)
      setLoading(false)
    }, (err) => {
      console.error(err)
      alert("Failed to load data. Please check your Firebase config.")
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const handleAddRow = () => setRows((r) => [...r, { ...emptyRow }])
  const handleRemoveRow = (index) => setRows((r) => r.length > 1 ? r.filter((_, i) => i !== index) : r)

  const handleRowChange = (index, key, value) => {
    setRows((r) => {
      const c = [...r]
      c[index] = { ...c[index], [key]: value }
      return c
    })
  }

  const validRow = (r) =>
    r.code.trim() &&
    r.supplierId.trim() &&
    r.supplierName.trim() &&
    !isNaN(Number(r.discount)) &&
    r.expiryDate.trim() &&
    (r.noOfTimes.toString().toLowerCase() === "infinity" || (!isNaN(Number(r.noOfTimes)) && r.noOfTimes.trim()))

  const handleSaveAll = async () => {
    const toSave = rows.filter(validRow)
    if (toSave.length === 0) {
      alert("Fill in at least one complete row.")
      return
    }
    setSaving(true)
    try {
      await Promise.all(
        toSave.map((r) =>
          addDoc(collection(db, "promocodes"), {
            code: r.code.trim(),
            supplierId: r.supplierId.trim(),
            supplierName: r.supplierName.trim(),
            discount: parseFloat(r.discount),
            expiryDate: r.expiryDate.trim(),
            noOfTimes: r.noOfTimes.toString().toLowerCase() === "infinity" ? "Infinity" : parseInt(r.noOfTimes, 10),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        )
      )
      alert(`${toSave.length} item(s) created.`)
      setRows([{ ...emptyRow }])
    } catch (e) {
      console.error(e)
      alert("Save failed. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return items
    return items.filter((i) =>
      i.code.toLowerCase().includes(q) ||
      i.supplierName.toLowerCase().includes(q) ||
      i.supplierId.toLowerCase().includes(q)
    )
  }, [items, search])

  const [editForm, setEditForm] = React.useState({ ...emptyRow })

  const openEdit = (p) => {
    setEdit(p)
    setEditForm({
      code: p.code ?? "",
      supplierId: p.supplierId ?? "",
      supplierName: p.supplierName ?? "",
      discount: p.discount ?? "",
      expiryDate: p.expiryDate ?? "",
      noOfTimes: p.noOfTimes ?? "",
    })
  }

  const closeEdit = () => setEdit(null)

  const handleEditSave = async () => {
    if (!edit) return
    if (!validRow(editForm)) {
      alert("All fields are required and must be valid.")
      return
    }
    try {
      await updateDoc(doc(db, "promocodes", edit.id), {
        code: editForm.code.trim(),
        supplierId: editForm.supplierId.trim(),
        supplierName: editForm.supplierName.trim(),
        discount: parseFloat(editForm.discount),
        expiryDate: editForm.expiryDate.trim(),
        noOfTimes: editForm.noOfTimes.toString().toLowerCase() === "infinity" ? "Infinity" : parseInt(editForm.noOfTimes, 10),
        updatedAt: serverTimestamp(),
      })
      alert("Promocode updated successfully.")
      closeEdit()
    } catch (e) {
      console.error(e)
      alert("Update failed. Please try again.")
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteDoc(doc(db, "promocodes", deleteTarget.id))
      alert("Promocode removed.")
    } catch (e) {
      console.error(e)
      alert("Delete failed. Please try again.")
    } finally {
      setDeleteTarget(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Add New Rows */}
      <Card>
        <CardHeader className="gap-2">
          <CardTitle>Promocodes</CardTitle>
          <CardDescription>Add multiple entries, then save them to Firestore.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3">
            {rows.map((r, i) => {
              const complete = validRow(r)
              return (
                <div
                  key={`row-${i}`}
                  className={cn(
                    "grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_1fr] gap-3 items-end rounded-md p-3 items-center",
                    complete ? "bg-muted/50" : "bg-transparent"
                  )}
                >
                  <div className="space-y-2">
                    <Label>Promo Code</Label>
                    <Input
                      placeholder="e.g., SAVE10"
                      value={r.code}
                      onChange={(e) => handleRowChange(i, "code", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Supplier ID</Label>
                    <Input
                      placeholder="e.g., 12345"
                      value={r.supplierId}
                      onChange={(e) => handleRowChange(i, "supplierId", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Supplier Name</Label>
                    <Input
                      placeholder="e.g., Acme Outlet"
                      value={r.supplierName}
                      onChange={(e) => handleRowChange(i, "supplierName", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Discount %</Label>
                    <Input
                      type="number"
                      placeholder="e.g., 10"
                      value={r.discount}
                      onChange={(e) => handleRowChange(i, "discount", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Expiry Date</Label>
                    <Input
                      type="date"
                      value={r.expiryDate}
                      onChange={(e) => handleRowChange(i, "expiryDate", e.target.value)}
                    />
                  </div>
                  <div className="py-1 space-y-2">
                    <Label>No of Times</Label>
                    <Input
                      list="noOfTimesOptions"
                      placeholder="e.g., 5 or Infinity"
                      value={r.noOfTimes}
                      onChange={(e) => handleRowChange(i, "noOfTimes", e.target.value)}
                    />
                    <datalist id="noOfTimesOptions">
                      <option value="1" />
                      <option value="5" />
                      <option value="10" />
                      <option value="20" />
                      <option value="Infinity" />
                    </datalist>
                  </div>
                  <div className="flex gap-2 md:justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(i)}
                      disabled={rows.length === 1}
                      className="text-red-600 hover:underline"
                    >
                      <Trash2 className="inline w-4 h-4 mr-1" /> Remove
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAddRow}
              className="px-4 py-2 transition bg-gray-200 rounded hover:bg-gray-300"
            >
              <Plus className="inline w-4 h-4 mr-2" />
              Add another row
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving}
              className="px-4 py-2 text-white transition rounded bg-primary hover:bg-primary/90 disabled:opacity-50"
            >
              {saving ? <Loader2 className="inline w-4 h-4 mr-2 animate-spin" /> : <Save className="inline w-4 h-4 mr-2" />}
              {saving ? "Saving..." : "Save all"}
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute w-4 h-4 transform -translate-y-1/2 left-2 top-1/2 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder="Search by code, supplier name, or ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Badge variant="secondary">{`${filtered.length} item(s)`}</Badge>
      </div>

      <Separator />

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Promocodes</CardTitle>
          <CardDescription>Real-time list from Firestore</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableCaption>
              {loading
                ? "Loading..."
                : filtered.length === 0
                ? "No promocodes found."
                : `Showing ${filtered.length} promocode(s).`}
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Promo Code</TableHead>
                <TableHead>Supplier ID</TableHead>
                <TableHead>Supplier Name</TableHead>
                <TableHead>Discount %</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead>No of Times</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7}>
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Loading data...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.code}</TableCell>
                    <TableCell>{p.supplierId}</TableCell>
                    <TableCell>{p.supplierName}</TableCell>
                    <TableCell>{p.discount ?? "-"}</TableCell>
                    <TableCell>{p.expiryDate ?? "-"}</TableCell>
                    <TableCell>{p.noOfTimes ?? "-"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="text-blue-600 hover:underline"
                        >
                          <Pencil className="inline w-4 h-4 mr-1" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="text-red-600 hover:underline"
                        >
                          <Trash2 className="inline w-4 h-4 mr-1" />
                          Delete
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!edit} onOpenChange={(o) => (!o ? closeEdit() : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Promocode</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2 ">
            <Label>Promo Code</Label>
            <Input value={editForm.code} onChange={(e) => setEditForm((s) => ({ ...s, code: e.target.value }))} />
            <Label>Supplier ID</Label>
            <Input value={editForm.supplierId} onChange={(e) => setEditForm((s) => ({ ...s, supplierId: e.target.value }))} />
            <Label>Supplier Name</Label>
            <Input value={editForm.supplierName} onChange={(e) => setEditForm((s) => ({ ...s, supplierName: e.target.value }))} />
            <Label>Discount %</Label>
            <Input type="number" value={editForm.discount} onChange={(e) => setEditForm((s) => ({ ...s, discount: e.target.value }))} />
            <Label>Expiry Date</Label>
            <Input type="date" value={editForm.expiryDate} onChange={(e) => setEditForm((s) => ({ ...s, expiryDate: e.target.value }))} />
            <Label>No of Times</Label>
            <Input
              list="noOfTimesOptionsEdit"
              placeholder="e.g., 5 or Infinity"
              value={editForm.noOfTimes}
              onChange={(e) => setEditForm((s) => ({ ...s, noOfTimes: e.target.value }))}
            />
            <datalist id="noOfTimesOptionsEdit">
              <option value="1" />
              <option value="5" />
              <option value="10" />
              <option value="20" />
              <option value="Infinity" />
            </datalist>
          </div>
          <DialogFooter className="gap-2">
            <button onClick={closeEdit} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">
              <X className="inline w-4 h-4 mr-2" />
              Cancel
            </button>
            <button onClick={handleEditSave} className="px-4 py-2 text-white rounded bg-primary hover:bg-primary/90">
              <Save className="inline w-4 h-4 mr-2" />
              Save changes
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => (!o ? setDeleteTarget(null) : null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this promocode?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The promocode will be permanently deleted from Firestore.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="text-white bg-destructive hover:bg-destructive/90"
            >
              <Trash2 className="inline w-4 h-4 mr-2" />
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
