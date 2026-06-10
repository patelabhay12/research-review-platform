"use client"
import { useState, useMemo } from "react"
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  getFilteredRowModel,
  ColumnFiltersState,
  RowSelectionState,
} from "@tanstack/react-table"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { updateArticle, bulkUpdateArticles } from "@/app/actions/article"
import { CheckCircle2, XCircle, HelpCircle, Search, Filter, Settings2, Sparkles } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

export interface Article {
  id: string;
  title: string;
  authors: string | null;
  journalBook: string | null;
  publicationYear: string | null;
  reviewStatus: 'PENDING' | 'INCLUDED' | 'EXCLUDED' | 'MAYBE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | null;
  reviewerNotes: string | null;
  [key: string]: any;
}

export interface Tag {
  id: string;
  name: string;
}

const formSchema = z.object({
  status: z.enum(['PENDING', 'INCLUDED', 'EXCLUDED', 'MAYBE']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', '']).optional(),
  notes: z.string().optional().nullable(),
})

type FormValues = z.infer<typeof formSchema>

function ArticleDrawer({
  article,
  onClose,
  onSave,
}: {
  article: Article;
  onClose: () => void;
  onSave: (id: string, updates: Partial<Article>) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: article.reviewStatus,
      priority: article.priority || "",
      notes: article.reviewerNotes || "",
    }
  })

  const onSubmit = async (values: FormValues) => {
    try {
      setSaving(true)
      await onSave(article.id, {
        reviewStatus: values.status,
        priority: values.priority === "" ? null : (values.priority as any),
        reviewerNotes: values.notes || null,
      })
      onClose()
    } catch (error) {
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-y-0 right-0 w-[400px] bg-white shadow-2xl border-l border-slate-200 p-8 z-50 overflow-y-auto flex flex-col transform transition-transform duration-300">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Sparkles className="w-4 h-4" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Review Article</h2>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-full w-8 h-8 flex items-center justify-center transition-colors cursor-pointer">&times;</button>
      </div>

      <div className="space-y-6 flex-1">
        <div>
          <label className="text-[10px] font-bold tracking-widest text-indigo-500 uppercase">Article Title</label>
          <p className="text-base font-semibold text-slate-900 mt-1 leading-snug">{article.title}</p>
        </div>
        <div>
          <label className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Authors</label>
          <p className="text-sm text-slate-600 mt-1">{article.authors || "Unknown"}</p>
        </div>

        <form id="drawer-form" onSubmit={handleSubmit(onSubmit)} className="bg-slate-50/50 rounded-xl p-5 border border-slate-100 space-y-5">
          <div>
            <label className="text-[11px] font-bold tracking-widest text-slate-500 uppercase block mb-2">Decision Status</label>
            <select {...register("status")} className="w-full bg-white border-slate-200 rounded-lg text-sm p-2.5 cursor-pointer border focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-shadow">
              <option value="PENDING">Pending Review</option>
              <option value="INCLUDED">Included</option>
              <option value="EXCLUDED">Excluded</option>
              <option value="MAYBE">Maybe / Unsure</option>
            </select>
            {errors.status && <p className="text-red-500 text-xs mt-1">{errors.status.message}</p>}
          </div>

          <div>
            <label className="text-[11px] font-bold tracking-widest text-slate-500 uppercase block mb-2">Review Priority</label>
            <select {...register("priority")} className="w-full bg-white border-slate-200 rounded-lg text-sm p-2.5 cursor-pointer border focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-shadow">
              <option value="">No Priority</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
            {errors.priority && <p className="text-red-500 text-xs mt-1">{errors.priority.message}</p>}
          </div>

          <div>
            <label className="text-[11px] font-bold tracking-widest text-slate-500 uppercase block mb-2">Reviewer Notes</label>
            <textarea 
              {...register("notes")}
              rows={5} 
              className="w-full bg-white border-slate-200 rounded-lg text-sm p-3 border focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-shadow resize-none" 
              placeholder="Capture important insights or reasons for exclusion here..."
            />
            {errors.notes && <p className="text-red-500 text-xs mt-1">{errors.notes.message}</p>}
          </div>
        </form>
      </div>

      <div className="pt-6 mt-6 flex gap-3 justify-end mt-auto">
        <Button variant="outline" onClick={onClose} type="button" className="rounded-lg shadow-sm">Cancel</Button>
        <Button type="submit" form="drawer-form" disabled={saving} className="bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg shadow-md shadow-indigo-200">
          {saving ? "Saving..." : "Save Decisions"}
        </Button>
      </div>
    </div>
  )
}

interface ArticleTableProps {
  articles: Article[];
  projectId: string;
  allTags?: Tag[];
  userId?: string;
}

export function ArticleTable({ articles, projectId }: ArticleTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null)
  
  const [localArticles, setLocalArticles] = useState<Article[]>(articles)

  useMemo(() => { setLocalArticles(articles) }, [articles])

  const handleDecision = async (articleId: string, decision: 'INCLUDED'|'EXCLUDED'|'MAYBE'|'PENDING') => {
    setLocalArticles(prev => prev.map(a => a.id === articleId ? { ...a, reviewStatus: decision } : a))
    await updateArticle({ articleId, projectId, reviewStatus: decision })
  }

  const handleSaveDetails = async (articleId: string, updates: Partial<Article>) => {
    setLocalArticles(prev => prev.map(a => a.id === articleId ? { ...a, ...updates } : a))
    await updateArticle({ articleId, projectId, ...updates })
  }

  const handleBulkStatus = async (status: 'INCLUDED'|'EXCLUDED'|'MAYBE') => {
    const ids = Object.keys(rowSelection).filter(id => rowSelection[id]).map(index => localArticles[parseInt(index)].id)
    if (ids.length === 0) return
    
    setLocalArticles(prev => prev.map(a => ids.includes(a.id) ? { ...a, reviewStatus: status } : a))
    await bulkUpdateArticles({ articleIds: ids, projectId, reviewStatus: status })
    setRowSelection({})
  }

  const columns = useMemo(() => [
    {
      id: "select",
      header: ({ table }: { table: any }) => (
        <div className="flex items-center justify-center pl-2">
          <input 
            type="checkbox" 
            checked={table.getIsAllPageRowsSelected()} 
            onChange={table.getToggleAllPageRowsSelectedHandler()} 
            className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer transition-all"
          />
        </div>
      ),
      cell: ({ row }: { row: any }) => (
        <div className="flex items-center justify-center pl-2">
          <input 
            type="checkbox" 
            checked={row.getIsSelected()} 
            onChange={row.getToggleSelectedHandler()}
            className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer transition-all"
          />
        </div>
      ),
    },
    {
      accessorKey: "title",
      header: "Title & Authors",
      cell: ({ row }: { row: any }) => {
        const article = row.original as Article;
        return (
          <div className="max-w-xl cursor-pointer group py-1" onClick={() => setSelectedArticle(article)}>
            <div className="text-[15px] font-semibold text-slate-900 truncate group-hover:text-indigo-600 group-hover:underline transition-colors" title={article.title}>{article.title}</div>
            <div className="text-sm text-slate-500 truncate mt-1 flex items-center gap-2" title={article.authors || ""}>
              {article.authors || "Unknown Authors"}
            </div>
          </div>
        )
      },
    },
    { 
      accessorKey: "publicationYear", 
      header: "Year",
      cell: ({ row }: { row: any }) => {
        const year = (row.original as Article).publicationYear;
        return <span className="text-slate-600 font-medium">{year || "-"}</span>
      }
    },
    {
      accessorKey: "journalBook",
      header: "Journal",
      cell: ({ row }: { row: any }) => {
        const article = row.original as Article;
        return <div className="truncate max-w-[150px] text-sm text-slate-600" title={article.journalBook || ""}>{article.journalBook || "-"}</div>
      }
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }: { row: any }) => {
        const p = (row.original as Article).priority
        if (!p) return <span className="text-slate-300 text-sm font-medium">-</span>
        return (
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider ${p==='HIGH'?'bg-red-50 text-red-700 border border-red-200':p==='MEDIUM'?'bg-amber-50 text-amber-700 border border-amber-200':'bg-slate-50 text-slate-700 border border-slate-200'}`}>
            {p}
          </span>
        )
      }
    },
    {
      accessorKey: "reviewStatus",
      header: "Status",
      cell: ({ row }: { row: any }) => {
        const status = (row.original as Article).reviewStatus
        return (
          <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm border ${
            status === 'INCLUDED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
            status === 'EXCLUDED' ? 'bg-rose-50 text-rose-700 border-rose-200' :
            status === 'MAYBE' ? 'bg-amber-50 text-amber-700 border-amber-200' :
            'bg-slate-50 text-slate-600 border-slate-200'
          }`}>
            {status}
          </span>
        )
      }
    },
    {
      id: "actions",
      header: "Quick Action",
      cell: ({ row }: { row: any }) => {
        const article = row.original as Article;
        return (
          <div className="flex gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
            <Button size="sm" variant="ghost" onClick={() => handleDecision(article.id, "INCLUDED")} title="Include" className={`h-8 w-8 p-0 rounded-full cursor-pointer transition-transform hover:scale-110 ${article.reviewStatus==='INCLUDED'?'bg-emerald-100 text-emerald-700':'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'}`}><CheckCircle2 className="w-4 h-4" /></Button>
            <Button size="sm" variant="ghost" onClick={() => handleDecision(article.id, "EXCLUDED")} title="Exclude" className={`h-8 w-8 p-0 rounded-full cursor-pointer transition-transform hover:scale-110 ${article.reviewStatus==='EXCLUDED'?'bg-rose-100 text-rose-700':'text-slate-400 hover:text-rose-600 hover:bg-rose-50'}`}><XCircle className="w-4 h-4" /></Button>
            <Button size="sm" variant="ghost" onClick={() => handleDecision(article.id, "MAYBE")} title="Maybe" className={`h-8 w-8 p-0 rounded-full cursor-pointer transition-transform hover:scale-110 ${article.reviewStatus==='MAYBE'?'bg-amber-100 text-amber-700':'text-slate-400 hover:text-amber-600 hover:bg-amber-50'}`}><HelpCircle className="w-4 h-4" /></Button>
          </div>
        )
      }
    }
  ], [localArticles])

  const table = useReactTable({
    data: localArticles,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onRowSelectionChange: setRowSelection,
    state: { sorting, columnFilters, rowSelection },
    initialState: { pagination: { pageSize: 15 } }
  })

  const selectedCount = Object.keys(rowSelection).filter(k => rowSelection[k]).length

  const pageIndex = table.getState().pagination.pageIndex;
  const pageCount = table.getPageCount() || 1;

  const generatePagination = (currentPage: number, totalPages: number) => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 2) return [1, 2, 3, '...', totalPages];
    if (currentPage >= totalPages - 1) return [1, '...', totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', currentPage, currentPage + 1, currentPage + 2, '...', totalPages];
  };

  const paginationItems = generatePagination(pageIndex, pageCount);

  return (
    <div className="flex flex-col h-full bg-white relative rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {selectedArticle && (
        <>
          <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-40 transition-opacity" onClick={() => setSelectedArticle(null)} />
          <ArticleDrawer
            article={selectedArticle}
            onClose={() => setSelectedArticle(null)}
            onSave={handleSaveDetails}
          />
        </>
      )}

      {/* Toolbar */}
      <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50/50 z-10">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search articles by title..."
              value={(table.getColumn("title")?.getFilterValue() as string) ?? ""}
              onChange={(event) => table.getColumn("title")?.setFilterValue(event.target.value)}
              className="pl-10 border-slate-200 focus-visible:ring-indigo-500 rounded-lg w-full shadow-sm h-10 text-sm bg-white"
            />
          </div>
          <div className="relative w-full sm:w-44 flex items-center">
             <Filter className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
             <select 
              className="pl-10 pr-8 py-2 border-slate-200 rounded-lg border text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none appearance-none bg-white shadow-sm w-full h-10 cursor-pointer transition-shadow"
              value={(table.getColumn("reviewStatus")?.getFilterValue() as string) ?? ""}
              onChange={(e) => table.getColumn("reviewStatus")?.setFilterValue(e.target.value)}
            >
               <option value="">All Statuses</option>
               <option value="PENDING">Pending</option>
               <option value="INCLUDED">Included</option>
               <option value="EXCLUDED">Excluded</option>
               <option value="MAYBE">Maybe</option>
             </select>
           </div>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {selectedCount > 0 && (
            <div className="flex items-center gap-3 bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-100 animate-in fade-in slide-in-from-right-4 shadow-sm">
               <span className="text-sm font-bold text-indigo-700">{selectedCount} selected</span>
              <div className="h-5 w-px bg-indigo-200 mx-1"></div>
              <button onClick={() => handleBulkStatus("INCLUDED")} className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer transition-colors">Include</button>
              <button onClick={() => handleBulkStatus("EXCLUDED")} className="text-sm font-semibold text-rose-700 hover:text-rose-800 cursor-pointer transition-colors">Exclude</button>
            </div>
          )}
          <Button variant="outline" size="sm" className="h-10 px-4 gap-2 text-slate-700 border-slate-300 hover:bg-slate-100 shadow-sm rounded-lg font-medium" onClick={() => window.location.href = `/api/export?projectId=${projectId}&type=all`}>
            <Settings2 className="w-4 h-4 text-slate-500" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-white">
        <Table>
          <TableHeader className="bg-slate-50 sticky top-0 z-10 shadow-sm border-b border-slate-200">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="text-[11px] font-bold uppercase tracking-widest text-slate-500 py-4">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="group hover:bg-slate-50/80 transition-colors border-b border-slate-100 data-[state=selected]:bg-indigo-50/60">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3.5 align-middle">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    <Search className="w-10 h-10 mb-3 opacity-30" />
                    <p className="text-base font-medium text-slate-600">No articles match your criteria.</p>
                    <p className="text-sm mt-1">Try adjusting your search or filters.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="p-4 border-t border-slate-200 flex items-center justify-between bg-slate-50/50 z-10">
        <span className="text-sm font-medium text-slate-600">
          Showing <span className="font-bold text-slate-900">{table.getRowModel().rows.length}</span> of <span className="font-bold text-slate-900">{table.getFilteredRowModel().rows.length}</span> articles
        </span>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="h-9 px-3 text-sm font-medium cursor-pointer rounded-lg border-slate-300 text-slate-700 shadow-sm hover:bg-slate-100">Previous</Button>
          <div className="flex items-center px-2 text-sm font-medium text-slate-600 gap-1.5">
            {paginationItems.map((item, idx) => {
              if (item === '...') {
                return <span key={`ellipsis-${idx}`} className="px-2 py-1 text-slate-400">...</span>
              }
              const isCurrent = item === pageIndex + 1;
              return (
                <button 
                  key={item} 
                  onClick={() => table.setPageIndex((item as number) - 1)}
                  className={`h-9 w-9 rounded-lg flex items-center justify-center font-medium cursor-pointer transition-all ${isCurrent ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200/50' : 'text-slate-700 hover:bg-slate-200 border border-transparent'}`}
                >
                  {item}
                </button>
              )
            })}
          </div>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="h-9 px-3 text-sm font-medium cursor-pointer rounded-lg border-slate-300 text-slate-700 shadow-sm hover:bg-slate-100">Next</Button>
        </div>
      </div>
    </div>
  )
}
