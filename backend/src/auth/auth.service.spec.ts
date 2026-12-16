import { jest, describe, beforeAll, beforeEach, it, expect } from '@jest/globals';
import { BadRequestException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash } from 'bcryptjs';
import { DataSource, Repository } from 'typeorm';
import { AuthService } from './auth.service';
import { CodigoService } from './codigo.service';
import { MailService } from './mail.service';
import { Usuario } from './entities/usuario.entity';
import { RegistroDto } from './dto/registro.dto';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- los mocks deben aceptar cualquier valor simulado
type Fn = (...args: any[]) => any;

const registro: RegistroDto = {
  nombres: 'Ana', apellidos: 'Prueba', identificacion: 'L04-001',
  correo: 'ana@example.test', telefono: '0991234567',
  username: 'ana_prueba', password: 'ClaveSegura2026!',
};

describe('AuthService', () => {
  let service: AuthService;
  let usuarios: { findOneBy: jest.Mock<Fn> };
  let jwt: { signAsync: jest.Mock<Fn> };
  let codigo: { generar: jest.Mock<Fn>; resumen: jest.Mock<Fn>; coincide: jest.Mock<Fn> };
  let mail: { enviarCodigo: jest.Mock<Fn> };
  let consulta: { where: jest.Mock<Fn>; orderBy: jest.Mock<Fn>; setLock: jest.Mock<Fn>; getOne: jest.Mock<Fn> };
  let manager: Record<'findOne' | 'query' | 'save' | 'create' | 'update', jest.Mock<Fn>> & { getRepository: jest.Mock<Fn> };
  let db: { transaction: jest.Mock<Fn>; query: jest.Mock<Fn> };
  let hashClave: string;

  beforeAll(async () => {
    hashClave = await hash(registro.password, 4);
  });

  beforeEach(() => {
    usuarios = { findOneBy: jest.fn<Fn>() };
    jwt = { signAsync: jest.fn<Fn>().mockResolvedValue('token.jwt.firmado') };
    codigo = {
      generar: jest.fn<Fn>().mockReturnValue('123456'),
      resumen: jest.fn<Fn>().mockReturnValue('a'.repeat(64)),
      coincide: jest.fn<Fn>(),
    };
    mail = { enviarCodigo: jest.fn<Fn>().mockResolvedValue(undefined) };
    consulta = {
      where: jest.fn<Fn>(), orderBy: jest.fn<Fn>(), setLock: jest.fn<Fn>(), getOne: jest.fn<Fn>(),
    };
    consulta.where.mockReturnValue(consulta);
    consulta.orderBy.mockReturnValue(consulta);
    consulta.setLock.mockReturnValue(consulta);
    manager = {
      findOne: jest.fn<Fn>().mockResolvedValue(null),
      query: jest.fn<Fn>().mockResolvedValue([{ id_rol: 'rol-lector' }]),
      // save(Entidad, datos) devuelve los datos con IDs; save(entidad) devuelve la misma entidad.
      save: jest.fn<Fn>().mockImplementation(async (a: unknown, b?: object) =>
        b ? { id_persona: 'id-persona', id_usuario: 'id-usuario', ...b } : a),
      create: jest.fn<Fn>().mockImplementation((_clase: unknown, datos: object) => ({ ...datos })),
      update: jest.fn<Fn>().mockResolvedValue({ affected: 1 }),
      getRepository: jest.fn<Fn>().mockReturnValue({ createQueryBuilder: () => consulta }),
    };
    db = {
      transaction: jest.fn<Fn>().mockImplementation((trabajo: Fn) => trabajo(manager)),
      query: jest.fn<Fn>(),
    };
    service = new AuthService(
      db as unknown as DataSource,
      usuarios as unknown as Repository<Usuario>,
      jwt as unknown as JwtService,
      codigo as unknown as CodigoService,
      mail as unknown as MailService,
    );
  });

  describe('registrar', () => {
    it('crea Persona, Usuario, UsuarioRol y verificación en una transacción y envía el código', async () => {
      const resultado = await service.registrar(registro);

      expect(db.transaction).toHaveBeenCalledTimes(1);
      expect(manager.save).toHaveBeenCalledTimes(4);
      expect(manager.create).toHaveBeenCalledWith(expect.anything(),
        expect.objectContaining({ username: 'ana_prueba', correo_verificado: false }));
      expect(mail.enviarCodigo).toHaveBeenCalledWith('ana@example.test', '123456');
      expect(resultado).toMatchObject({ id_usuario: 'id-usuario', verificado: false, correo_enviado: true });
    });

    it('nunca guarda la contraseña en texto plano', async () => {
      await service.registrar(registro);

      const usuario = manager.create.mock.calls
        .map((llamada) => llamada[1] as { password_hash?: string })
        .find((datos) => datos.password_hash);
      expect(usuario?.password_hash).toMatch(/^\$2[aby]\$12\$/);
      expect(usuario?.password_hash).not.toContain(registro.password);
    });

    it('guarda telefono null cuando no se envía', async () => {
      await service.registrar({ ...registro, telefono: undefined });

      expect(manager.create).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ telefono: null }));
    });

    it('rechaza una identificación ya registrada (409)', async () => {
      manager.findOne.mockResolvedValueOnce({ id_persona: 'existe' });

      await expect(service.registrar(registro)).rejects.toThrow(ConflictException);
      expect(manager.save).not.toHaveBeenCalled();
    });

    it('rechaza un nombre de usuario ya usado (409)', async () => {
      manager.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce({ id_usuario: 'existe' });

      await expect(service.registrar(registro)).rejects.toThrow('Nombre de usuario no disponible');
    });

    it('exige que exista el rol LECTOR', async () => {
      manager.query.mockResolvedValue([]);

      await expect(service.registrar(registro)).rejects.toThrow(BadRequestException);
    });

    it('traduce una violación de unicidad de PostgreSQL (23505) a 409', async () => {
      db.transaction.mockRejectedValue(Object.assign(new Error('duplicado'), { code: '23505' }));

      await expect(service.registrar(registro)).rejects.toThrow(ConflictException);
    });

    it('propaga otros errores sin crear la cuenta', async () => {
      db.transaction.mockRejectedValue(new Error('fallo controlado'));

      await expect(service.registrar(registro)).rejects.toThrow('fallo controlado');
      expect(mail.enviarCodigo).not.toHaveBeenCalled();
    });

    it('crea la cuenta aunque el correo falle e indica usar /auth/reenviar', async () => {
      mail.enviarCodigo.mockRejectedValue(new Error('SMTP caído'));

      const resultado = await service.registrar(registro);

      expect(resultado).toMatchObject({ correo_enviado: false });
      expect(resultado.mensaje).toContain('/auth/reenviar');
    });
  });

  describe('reenviar', () => {
    const respuesta = { mensaje: 'Si la cuenta está pendiente, se procesará el reenvío.' };

    it('no revela si el usuario no existe', async () => {
      usuarios.findOneBy.mockResolvedValue(null);

      expect(await service.reenviar('nadie')).toEqual(respuesta);
      expect(db.transaction).not.toHaveBeenCalled();
    });

    it('no reenvía a cuentas ya verificadas', async () => {
      usuarios.findOneBy.mockResolvedValue({ id_usuario: 'u1', correo_verificado: true });

      expect(await service.reenviar('ana_prueba')).toEqual(respuesta);
      expect(mail.enviarCodigo).not.toHaveBeenCalled();
    });

    it('invalida códigos anteriores y envía uno nuevo', async () => {
      usuarios.findOneBy.mockResolvedValue({ id_usuario: 'u1', id_persona: 'p1', correo_verificado: false });
      manager.findOne.mockResolvedValue({ correo: 'ana@example.test' });

      expect(await service.reenviar('ana_prueba')).toEqual(respuesta);
      expect(manager.update).toHaveBeenCalledWith(expect.anything(), { id_usuario: 'u1', usado: false }, { usado: true });
      expect(mail.enviarCodigo).toHaveBeenCalledWith('ana@example.test', '123456');
    });

    it('no envía correo si la persona ya no existe', async () => {
      usuarios.findOneBy.mockResolvedValue({ id_usuario: 'u1', id_persona: 'p1', correo_verificado: false });
      manager.findOne.mockResolvedValue(null);

      await service.reenviar('ana_prueba');

      expect(mail.enviarCodigo).not.toHaveBeenCalled();
    });
  });

  describe('verificar', () => {
    const dto = { username: 'ana_prueba', codigo: '123456' };
    const vigente = () => ({ intentos: 0, usado: false, codigo_hash: 'a'.repeat(64), vence_en: new Date(Date.now() + 60_000) });

    it('activa la cuenta con el código correcto', async () => {
      const usuario = { id_usuario: 'u1', correo_verificado: false };
      const verificacion = vigente();
      manager.findOne.mockResolvedValue(usuario);
      consulta.getOne.mockResolvedValue(verificacion);
      codigo.coincide.mockReturnValue(true);

      expect(await service.verificar(dto)).toEqual({ mensaje: 'Correo verificado; ya puede iniciar sesión' });
      expect(verificacion.usado).toBe(true);
      expect(usuario.correo_verificado).toBe(true);
      expect(consulta.setLock).toHaveBeenCalledWith('pessimistic_write');
    });

    it('cuenta el intento fallido con un código incorrecto', async () => {
      const verificacion = vigente();
      manager.findOne.mockResolvedValue({ id_usuario: 'u1', correo_verificado: false });
      consulta.getOne.mockResolvedValue(verificacion);
      codigo.coincide.mockReturnValue(false);

      await expect(service.verificar(dto)).rejects.toThrow(BadRequestException);
      expect(verificacion.intentos).toBe(1);
      expect(manager.save).toHaveBeenCalledWith(verificacion);
    });

    it.each([
      ['el usuario no existe', null, vigente()],
      ['la cuenta ya está verificada', { id_usuario: 'u1', correo_verificado: true }, vigente()],
      ['no hay código pendiente', { id_usuario: 'u1', correo_verificado: false }, null],
      ['se agotaron los 5 intentos', { id_usuario: 'u1', correo_verificado: false }, { ...vigente(), intentos: 5 }],
      ['el código caducó', { id_usuario: 'u1', correo_verificado: false }, { ...vigente(), vence_en: new Date(Date.now() - 1) }],
    ])('rechaza cuando %s', async (_caso, usuario, verificacion) => {
      manager.findOne.mockResolvedValue(usuario);
      consulta.getOne.mockResolvedValue(verificacion);

      await expect(service.verificar(dto)).rejects.toThrow('Código inválido, usado o caducado');
      expect(codigo.coincide).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    const credenciales = { username: 'ana_prueba', password: registro.password };
    const cuenta = () => ({ id_usuario: 'u1', username: 'ana_prueba', password_hash: hashClave, estado: true, correo_verificado: true });

    it('firma un JWT con credenciales válidas', async () => {
      usuarios.findOneBy.mockResolvedValue(cuenta());

      expect(await service.login(credenciales)).toEqual({
        access_token: 'token.jwt.firmado', token_type: 'Bearer', expires_in: '30m',
      });
      expect(jwt.signAsync).toHaveBeenCalledWith({ sub: 'u1', username: 'ana_prueba' });
    });

    // Las cuentas se crean al ejecutar cada caso: el hash se calcula en beforeAll.
    it.each([
      ['el usuario no existe', () => null, registro.password],
      ['la cuenta está inactiva', () => ({ ...cuenta(), estado: false }), registro.password],
      ['la contraseña es incorrecta', cuenta, 'Incorrecta2026'],
    ])('rechaza con el mismo mensaje cuando %s', async (_caso, usuario, password) => {
      usuarios.findOneBy.mockResolvedValue(usuario());

      await expect(service.login({ ...credenciales, password })).rejects.toThrow('Credenciales inválidas');
      expect(jwt.signAsync).not.toHaveBeenCalled();
    });

    it('rechaza cuentas sin correo verificado', async () => {
      usuarios.findOneBy.mockResolvedValue({ ...cuenta(), correo_verificado: false });

      await expect(service.login(credenciales)).rejects.toThrow(UnauthorizedException);
      await expect(service.login(credenciales)).rejects.toThrow('verificar su correo');
    });
  });

  it('listarUsuarios no expone hashes ni códigos', async () => {
    db.query.mockResolvedValue([{ id_usuario: 'u1', username: 'ana_prueba' }]);

    expect(await service.listarUsuarios()).toEqual([{ id_usuario: 'u1', username: 'ana_prueba' }]);
    const sql = String(db.query.mock.calls[0][0]);
    expect(sql).not.toContain('password_hash');
    expect(sql).not.toContain('codigo_hash');
  });
});
