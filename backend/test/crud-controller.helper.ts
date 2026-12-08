import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { Test } from '@nestjs/testing';
import type { Type } from '@nestjs/common';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- los mocks deben aceptar cualquier valor simulado
type Fn = (...args: any[]) => any;
type MetodoCrud = 'create' | 'findAll' | 'findOne' | 'update' | 'remove';

interface ControladorCrud<Dto, Cambios> {
  create(dto: Dto): unknown;
  findAll(): unknown;
  findOne(id: string): unknown;
  update(id: string, cambios: Cambios): unknown;
  remove(id: string): unknown;
}

export interface OpcionesCrud<Dto, Cambios> {
  nombre: string;
  controlador: Type<ControladorCrud<Dto, Cambios>>;
  servicio: Type<unknown>;
  campoId: string;
  dto: Dto;
  cambios: Cambios;
}

export const ID_PRUEBA = '550e8400-e29b-41d4-a716-446655440000';

// Casos comunes a los controladores CRUD: cada ruta delega en su método del servicio.
export function probarControladorCrud<Dto extends object, Cambios extends object>(
  o: OpcionesCrud<Dto, Cambios>,
) {
  describe(o.nombre, () => {
    const entidad = { [o.campoId]: ID_PRUEBA, ...o.dto, estado: true };
    let controller: ControladorCrud<Dto, Cambios>;
    let service: Record<MetodoCrud, jest.Mock<Fn>>;

    beforeEach(async () => {
      service = {
        create: jest.fn<Fn>(),
        findAll: jest.fn<Fn>(),
        findOne: jest.fn<Fn>(),
        update: jest.fn<Fn>(),
        remove: jest.fn<Fn>(),
      };

      const module = await Test.createTestingModule({
        controllers: [o.controlador],
        providers: [{ provide: o.servicio, useValue: service }],
      }).compile();

      controller = module.get(o.controlador);
    });

    it('POST delega la creación en el servicio', async () => {
      service.create.mockResolvedValue(entidad);

      const resultado = await controller.create(o.dto);

      expect(service.create).toHaveBeenCalledWith(o.dto);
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

      const resultado = await controller.findOne(ID_PRUEBA);

      expect(service.findOne).toHaveBeenCalledWith(ID_PRUEBA);
      expect(resultado).toEqual(entidad);
    });

    it('PATCH :id envía el ID y los cambios', async () => {
      service.update.mockResolvedValue({ ...entidad, ...o.cambios });

      const resultado = await controller.update(ID_PRUEBA, o.cambios);

      expect(service.update).toHaveBeenCalledWith(ID_PRUEBA, o.cambios);
      expect(resultado).toMatchObject(o.cambios);
    });

    it('DELETE :id elimina por el ID recibido', async () => {
      service.remove.mockResolvedValue(undefined);

      const resultado = await controller.remove(ID_PRUEBA);

      expect(service.remove).toHaveBeenCalledWith(ID_PRUEBA);
      expect(resultado).toBeUndefined();
    });
  });
}
