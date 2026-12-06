export class Loan {
    id: number;
    memberId: number;
    memberName: string;
    bookId: number;
    bookTitle: string;
    borrowDate: string;
    returnDate: string | null;
    status: 'BORROWED' | 'RETURNED';
}
