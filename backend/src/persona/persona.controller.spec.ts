import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { PersonaController } from './persona.controller.js';
import { PersonaService } from './persona.service.js';
import { CreatePersonaDto } from './dto/create-persona.dto.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- los mocks deben aceptar cualquier valor simulado
type Fn = (...args: any[]) => any;

const ID = '550e8400-e29b-41d4-a716-446655440000';
const dto: CreatePersonaDto = {
  nombres: 'Ana',
  apellidos: 'Perez',
  identificacion: 'PRUEBA-001',
  correo: 'ana.prueba@example.com',
  telefono: '0991234567',
};
const entidad = { id_persona: ID, ...dto, estado: true };

describe('PersonaController', () => {
  let controller: PersonaController;
  let service: Record<'create' | 'findAll' | 'findOne' | 'update' | 'remove', jest.Mock<Fn>>;

  beforeEach(async () => {
    service = {
      create: jest.fn<Fn>(),
      findAll: jest.fn<Fn>(),
      findOne: jest.fn<Fn>(),
      update: jest.fn<Fn>(),
      remove: jest.fn<Fn>(),
    };

    const module = await Test.createTestingModule({
      controllers: [PersonaController],
      providers: [{ provide: PersonaService, useValue: service }],
    }).compile();

    controller = module.get(PersonaController);
  });

  it('POST delega la creación en el servicio', async () => {
    service.create.mockResolvedValue(entidad);

    const resultado = await controller.create(dto);

    expect(service.create).toHaveBeenCalledWith(dto);
    expect(resultado).toEqual(entidad);
  });

  it('GET lista mediante el servicio', async () => {
    service.findAll.mockResolvedValue([entidad]);

    const resultado = await controller.findAll();

    expect(service.findAll).toHaveBeenCalledTimes(1);
    expect(resultado).toEqual([entidad]);
  });

  it('GET :id consulta por el ID recibido', async () => {
    service.findOne.mockResolvedValue(entidad);

    const resultado = await controller.findOne(ID);

    expect(service.findOne).toHaveBeenCalledWith(ID);
    expect(resultado).toEqual(entidad);
  });

  it('PATCH :id envía el ID y los cambios', async () => {
    const cambios = { telefono: '0987654321' };
    service.update.mockResolvedValue({ ...entidad, ...cambios });

    const resultado = await controller.update(ID, cambios);

    expect(service.update).toHaveBeenCalledWith(ID, cambios);
    expect(resultado).toMatchObject(cambios);
  });

  it('DELETE :id elimina por el ID recibido', async () => {
    service.remove.mockResolvedValue(undefined);

    const resultado = await controller.remove(ID);

    expect(service.remove).toHaveBeenCalledWith(ID);
    expect(resultado).toBeUndefined();
  });
});
