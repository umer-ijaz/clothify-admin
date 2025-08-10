type ExportOptions = {
	sheetName?: string
	columnWidths?: number[]
}

export const exportToExcel = async (
	data: Record<string, any>[],
	fileName: string,
	options: ExportOptions = {}
) => {
	const XLSX = await import('xlsx')

	const worksheet = XLSX.utils.json_to_sheet(data)

	if (options.columnWidths && options.columnWidths.length) {
		;(worksheet as any)['!cols'] = options.columnWidths.map((wch) => ({ wch }))
	}

	const workbook = XLSX.utils.book_new()
	XLSX.utils.book_append_sheet(
		workbook,
		worksheet,
		options.sheetName || 'Sheet1'
	)

	XLSX.writeFile(workbook, `${fileName}.xlsx`)
}

export default exportToExcel
