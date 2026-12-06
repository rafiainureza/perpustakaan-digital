import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { Book } from './entities/book.entity';

@Injectable()
export class BooksService {
  private books: Book[] = [
    {
      id: 1,
      title: 'Clean Code',
      author: 'Robert C. Martin',
      isbn: '978-0132350884',
      stock: 3,
    },
    {
      id: 2,
      title: 'The Pragmatic Programmer',
      author: 'Andrew Hunt & David Thomas',
      isbn: '978-0135957059',
      stock: 1,
    },
  ];
  private nextId = 3;

  create(createBookDto: CreateBookDto): Book {
    const newBook: Book = {
      id: this.nextId++,
      ...createBookDto,
    };
    this.books.push(newBook);
    return newBook;
  }

  findAll(): Book[] {
    return this.books;
  }

  findOne(id: number): Book {
    const book = this.books.find((item) => item.id === id);
    if (!book) {
      throw new NotFoundException(`Buku dengan ID ${id} tidak ditemukan`);
    }
    return book;
  }

  update(id: number, updateBookDto: UpdateBookDto): Book {
    const book = this.findOne(id);
    Object.assign(book, updateBookDto);
    return book;
  }

  remove(id: number): { message: string } {
    const index = this.books.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Buku dengan ID ${id} tidak ditemukan`);
    }
    this.books.splice(index, 1);
    return { message: `Buku dengan ID ${id} berhasil dihapus` };
  }

  // Dipanggil oleh LoansService saat buku dipinjam
  decreaseStock(id: number): void {
    const book = this.findOne(id);
    if (book.stock <= 0) {
      throw new BadRequestException(
        `Stok buku "${book.title}" sedang kosong (0)`,
      );
    }
    book.stock -= 1;
  }

  // Dipanggil oleh LoansService saat buku dikembalikan (Fitur Nilai Plus #1)
  increaseStock(id: number): void {
    const book = this.findOne(id);
    book.stock += 1;
  }
}