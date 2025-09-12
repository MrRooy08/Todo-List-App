
export const dateToString = (date: Date | null | undefined): string => {
    if (!date) return '';
    try {
        return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD format for date inputs
    } catch (e) {
        console.error('Invalid date:', date);
        return '';
    }
};

export const dateToInputValue = (date: Date | null | undefined): string => {
    if (!date) return "";

    const d = typeof date === "string" ? new Date(date) : date;
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, "0"); 
    const day = d.getDate().toString().padStart(2, "0");
    return `${year}-${month}-${day}`;
};

export const stringToDate = (dateStr: string | undefined): Date | null => {
    return dateStr ? new Date(dateStr) : null;
};
