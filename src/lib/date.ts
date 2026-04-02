import { isToday, isYesterday, format } from "date-fns"

export function extractTime(date: Date) {
    const d = new Date(date.toLocaleString())

    if (isToday(d)) {
        return format(d, "p")
    }

    if (isYesterday(d)) {
        return 'Yesterday'
    }

    return format(d, "dd/MM/yyyy")

}