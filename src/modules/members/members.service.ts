import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { Member } from './entities/member.entity';

@Injectable()
export class MembersService {
  private members: Member[] = [
    {
      id: 1,
      name: 'Rafi Ainu Reza',
      email: 'rafi@student.ac.id',
      memberCode: 'LIB-2026-001',
      isActive: true,
    },
    {
      id: 2,
      name: 'Siti Aminah',
      email: 'siti@student.ac.id',
      memberCode: 'LIB-2026-002',
      isActive: false, // Contoh member non-aktif untuk uji validasi
    },
  ];
  private nextId = 3;

  create(createMemberDto: CreateMemberDto): Member {
    const newMember: Member = {
      id: this.nextId++,
      name: createMemberDto.name,
      email: createMemberDto.email,
      memberCode: createMemberDto.memberCode,
      isActive: createMemberDto.isActive ?? true,
    };
    this.members.push(newMember);
    return newMember;
  }

  findAll(): Member[] {
    return this.members;
  }

  findOne(id: number): Member {
    const member = this.members.find((item) => item.id === id);
    if (!member) {
      throw new NotFoundException(`Anggota dengan ID ${id} tidak ditemukan`);
    }
    return member;
  }

  update(id: number, updateMemberDto: UpdateMemberDto): Member {
    const member = this.findOne(id);
    Object.assign(member, updateMemberDto);
    return member;
  }

  remove(id: number): { message: string } {
    const index = this.members.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Anggota dengan ID ${id} tidak ditemukan`);
    }
    this.members.splice(index, 1);
    return { message: `Anggota dengan ID ${id} berhasil dihapus` };
  }
}