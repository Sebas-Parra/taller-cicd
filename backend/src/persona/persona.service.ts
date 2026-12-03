import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { Persona } from './entities/persona.entity.js';
import { CreatePersonaDto } from './dto/create-persona.dto.js';
import { UpdatePersonaDto } from './dto/update-persona.dto.js';

@Injectable()
export class PersonaService {
  constructor(
    @InjectRepository(Persona)
    private readonly personaRepository: Repository<Persona>,
  ) {}

  async create(createPersonaDto: CreatePersonaDto) {
    try {
      const persona = this.personaRepository.create(createPersonaDto);
      return await this.personaRepository.save(persona);
    } catch (error) {
      if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
        throw new ConflictException('La identificación ya existe');
      }
      throw error;
    }
  }

  async findAll() {
    return await this.personaRepository.find({
      order: { apellidos: 'ASC', nombres: 'ASC' },
    });
  }

  async findOne(id: string) {
    const persona = await this.personaRepository.findOneBy({ id_persona: id });
    if (!persona) {
      throw new NotFoundException(`Persona con ID ${id} no encontrada`);
    }
    return persona;
  }

  async update(id: string, updatePersonaDto: UpdatePersonaDto) {
    if (Object.keys(updatePersonaDto).length === 0) {
      throw new BadRequestException('Debe proporcionar al menos un campo para actualizar');
    }
    try {
      const result = await this.personaRepository.update(
        { id_persona: id },
        updatePersonaDto,
      );
      if (result.affected === 0) {
        throw new NotFoundException(`Persona con ID ${id} no encontrada`);
      }
      return await this.findOne(id);
    } catch (error) {
      if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
        throw new ConflictException('La identificación ya existe');
      }
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw error;
    }
  }

  async remove(id: string) {
    try {
      const result = await this.personaRepository.delete({ id_persona: id });
      if (result.affected === 0) {
        throw new NotFoundException(`Persona con ID ${id} no encontrada`);
      }
    } catch (error) {
      if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23503') {
        throw new ConflictException('No se puede eliminar: hay usuarios asociados');
      }
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw error;
    }
  }
}
