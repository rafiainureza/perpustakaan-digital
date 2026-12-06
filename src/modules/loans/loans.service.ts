import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateLoanDto } from './dto/create-loan.dto';
import { UpdateLoanDto } from './dto/update-loan.dto';
import { Loan } from './entities/loan.entity';
import { BooksService } from '../books/books.service';
import { MembersService } from '../members/members.service';

@Injectable()
export class LoansService {
  // Fitur Nilai Plus #4: Logging aktivitas peminjaman dan pengembalian
  private readonly logger = new Logger(LoansService.name);
  private loans: Loan[] = [];
  private nextId = 1;
  private readonly MAX_ACTIVE_LOANS = 3;

  constructor(
    private readonly booksService: BooksService,
    private readonly membersService: MembersService,
  ) {}

  create(createLoanDto: CreateLoanDto): Loan {
    const { memberId, bookId } = createLoanDto;

    // 1. Validasi keberadaan anggota & status aktif
    const member = this.membersService.findOne(memberId);
    if (!member.isActive) {
      this.logger.warn(
        `Gagal pinjam: Anggota "${member.name}" (ID: ${memberId}) tidak aktif`,
      );
      throw new BadRequestException(
        `Anggota "${member.name}" berstatus tidak aktif dan tidak dapat meminjam buku`,
      );
    }

    // 2. Fitur Nilai Plus #3: Validasi batas maksimal peminjaman aktif per member (maks. 3 buku)
    const activeLoans = this.findActiveByMember(memberId);
    if (activeLoans.length >= this.MAX_ACTIVE_LOANS) {
      this.logger.warn(
        `Gagal pinjam: Anggota "${member.name}" telah mencapai batas maksimal (${this.MAX_ACTIVE_LOANS} buku)`,
      );
      throw new BadRequestException(
        `Anggota "${member.name}" sudah meminjam ${activeLoans.length} buku aktif (batas maksimal ${this.MAX_ACTIVE_LOANS} buku)`,
      );
    }

    // 3. Validasi keberadaan buku & kurangi stok secara otomatis
    const book = this.booksService.findOne(bookId);
    this.booksService.decreaseStock(bookId);

    // 4. Catat transaksi peminjaman
    const newLoan: Loan = {
      id: this.nextId++,
      memberId: member.id,
      memberName: member.name,
      bookId: book.id,
      bookTitle: book.title,
      borrowDate: new Date().toISOString(),
      returnDate: null,
      status: 'BORROWED',
    };

    this.loans.push(newLoan);
    this.logger.log(
      `[PEMINJAMAN] Loan #${newLoan.id} | Anggota: "${member.name}" meminjam "${book.title}" (Sisa stok: ${book.stock})`,
    );

    return newLoan;
  }

  findAll(): Loan[] {
    return this.loans;
  }

  findOne(id: number): Loan {
    const loan = this.loans.find((item) => item.id === id);
    if (!loan) {
      throw new NotFoundException(`Transaksi peminjaman ID ${id} tidak ditemukan`);
    }
    return loan;
  }

  // Fitur Nilai Plus #2: Riwayat peminjaman aktif per member
  findActiveByMember(memberId: number): Loan[] {
    this.membersService.findOne(memberId); // Pastikan member ada
    return this.loans.filter(
      (loan) => loan.memberId === memberId && loan.status === 'BORROWED',
    );
  }

  // Fitur Nilai Plus #1: Pengembalian buku yang otomatis menambah stok kembali
  returnBook(id: number): Loan {
    const loan = this.findOne(id);
    if (loan.status === 'RETURNED') {
      throw new BadRequestException(
        `Buku "${loan.bookTitle}" pada transaksi #${id} sudah dikembalikan sebelumnya`,
      );
    }

    loan.status = 'RETURNED';
    loan.returnDate = new Date().toISOString();
    this.booksService.increaseStock(loan.bookId);

    const updatedBook = this.booksService.findOne(loan.bookId);
    this.logger.log(
      `[PENGEMBALIAN] Loan #${loan.id} | Anggota: "${loan.memberName}" mengembalikan "${loan.bookTitle}" (Stok sekarang: ${updatedBook.stock})`,
    );

    return loan;
  }

  update(id: number, updateLoanDto: UpdateLoanDto): Loan {
    const loan = this.findOne(id);
    Object.assign(loan, updateLoanDto);
    return loan;
  }

  remove(id: number): { message: string } {
    const index = this.loans.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Transaksi peminjaman ID ${id} tidak ditemukan`);
    }
    this.loans.splice(index, 1);
    return { message: `Transaksi peminjaman ID ${id} berhasil dihapus` };
  }
}