import { describe, beforeEach, it, expect, vi } from 'vitest';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError } from 'typeorm';
import { CreatePersonaDto } from './dto/create-persona.dto.js';
import { Persona } from './entities/persona.entity.js';
import { PersonaService } from './persona.service.js';

// Función genérica para que los mocks acepten cualquier valor en mockResolvedValue.
type Fn = (...args: any[]) => any;

const ID = '550e8400-e29b-41d4-a716-446655440000';

const personaEjemplo: Persona = {
  id_persona: ID,
  nombres: 'Isabel',
  apellidos: 'Alvarez',
  identificacion: '172596083',
  correo: 'isabel.prueba@gmail.com',
  telefono: '0991234567',
  estado: true,
};

const dtoEjemplo: CreatePersonaDto = {
  nombres: 'Ana',
  apellidos: 'Perez',
  identificacion: 'PRUEBA-001',
  correo: 'ana.prueba@example.com',
  telefono: '0991234567',
};

// Simula el error que lanza PostgreSQL (23505 = único, 23503 = clave foránea).
function errorPostgres(code: string) {
  return new QueryFailedError('SQL', [], Object.assign(new Error('pg'), { code }));
}

describe('PersonaService', () => {
  let service: PersonaService;
  // Repositorio simulado: solo los métodos que PersonaService usa realmente.
  let repo: {
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    findOneBy: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  // Mocks nuevos antes de cada caso: ninguna prueba contamina a otra.
  beforeEach(async () => {
    repo = {
      create: vi.fn<Fn>(),
      save: vi.fn<Fn>(),
      find: vi.fn<Fn>(),
      findOneBy: vi.fn<Fn>(),
      update: vi.fn<Fn>(),
      delete: vi.fn<Fn>(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonaService,
        { provide: getRepositoryToken(Persona), useValue: repo },
      ],
    }).compile();

    service = module.get(PersonaService);
  });


  it('C02: rechaza una identificación duplicada con 409', async () => {
    // ARRANGE
    repo.create.mockReturnValue(personaEjemplo);
    const pgError = errorPostgres('23505');
    repo.save.mockRejectedValue(pgError);

    // ACT
    const accion = service.create(dtoEjemplo);

    // ASSERT
    await expect(accion).rejects.toThrow(ConflictException);
    expect(repo.save).toHaveBeenCalledTimes(1);
  });


  it('C06: rechaza un ID que no existe', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(null);

    // ACT
    const accion = service.findOne(ID);

    // ASSERT
    await expect(accion).rejects.toThrow(NotFoundException);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: ID });
  });


});