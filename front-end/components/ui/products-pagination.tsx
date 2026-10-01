"use client"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { useParams } from "next/navigation"
import { generatePagination } from "@/components/utils/Pagination-util"

interface ProductsPaginationProps {
  totalItems: number
  currentPage: number
  totalPages: number
}

export default function ProductsPagination({
  totalItems,
  currentPage,
  totalPages,
}: ProductsPaginationProps) {
  const params = useParams()
  const slug = params.slug

  const pages = generatePagination(currentPage, totalPages)

  return (
    <Pagination>
      <PaginationContent>
        {/* PREVIOUS */}
        <PaginationItem>
          <PaginationPrevious
            href={`/products/${slug}?page=${Math.max(1, currentPage - 1)}`}
          ></PaginationPrevious>
        </PaginationItem>

        {/* PAGE NUMBERS */}
        {pages.map((page, index) =>
          page === "..." ? (
            <PaginationItem key={`ellipsis-${index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={page}>
              <PaginationLink
                isActive={currentPage === page}
                href={`/products/${slug}?page=${page}`}
              >
                {" "}
                {page}
              </PaginationLink>
            </PaginationItem>
          )
        )}

        {/* NEXT */}
        <PaginationItem>
          <PaginationNext
            href={`/products/${slug}?page=${Math.min(totalPages, currentPage + 1)}`}
          ></PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
