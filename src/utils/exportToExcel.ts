import * as XLSX from 'xlsx'

type ExportOptions = {
	sheetName?: string
	columnWidths?: number[]
}

export const exportToExcel = (
	data: Record<string, any>[],
	fileName: string,
	options: ExportOptions = {}
) => {
	// Create worksheet from data
	const worksheet = XLSX.utils.json_to_sheet(data)

	// Get the range of the worksheet
	const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1')
	
	// Style the header row (row 0)
	for (let col = range.s.c; col <= range.e.c; col++) {
		const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col })
		if (!worksheet[cellAddress]) continue
		
		// Add header styling
		worksheet[cellAddress].s = {
			font: {
				bold: true,
				color: { rgb: "FFFFFF" },
				sz: 12,
				name: "Calibri"
			},
			fill: {
				fgColor: { rgb: "4472C4" }, // Blue background
				bgColor: { rgb: "4472C4" }
			},
			alignment: {
				horizontal: "center",
				vertical: "center"
			},
			border: {
				top: { style: "thin", color: { rgb: "FFFFFF" } },
				bottom: { style: "thin", color: { rgb: "FFFFFF" } },
				left: { style: "thin", color: { rgb: "FFFFFF" } },
				right: { style: "thin", color: { rgb: "FFFFFF" } }
			}
		}
	}

	// Set column widths if provided
	if (options.columnWidths && options.columnWidths.length) {
		worksheet['!cols'] = options.columnWidths.map((wch) => ({ wch }))
	}

	// Auto-filter for the data (only if ref exists)
	if (worksheet['!ref']) {
		worksheet['!autofilter'] = { ref: worksheet['!ref'] }
	}

	// Create workbook and add the styled worksheet
	const workbook = XLSX.utils.book_new()
	XLSX.utils.book_append_sheet(
		workbook,
		worksheet,
		options.sheetName || 'Sheet1'
	)

	// Write file
	XLSX.writeFile(workbook, `${fileName}.xlsx`)
}

export default exportToExcel;
