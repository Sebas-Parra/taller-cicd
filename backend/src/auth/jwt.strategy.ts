import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { DataSource, Repository } from 'typeorm';
import { Usuario } from './entities/usuario.entity';

interface PayloadJwt {
  sub: string;
  username: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @InjectRepository(Usuario) private readonly usuarios: Repository<Usuario>,
    private readonly db: DataSource,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  // Passport ya verificó firma y vencimiento; aquí se confirma que la cuenta siga activa.
  async validate(payload: PayloadJwt) {
    const usuario = await this.usuarios.findOneBy({ id_usuario: payload.sub });
    if (!usuario || !usuario.estado || !usuario.correo_verificado) {
      throw new UnauthorizedException('Cuenta no disponible');
    }
    // Roles leídos en cada petición: un cambio de rol aplica sin emitir un token nuevo.
    const filas: Array<{ nombre: string }> = await this.db.query(
      `SELECT r.nombre FROM usuario_rol ur JOIN rol r ON r.id_rol = ur.id_rol
       WHERE ur.id_usuario = $1 AND ur.estado = TRUE AND r.estado = TRUE`,
      [usuario.id_usuario],
    );
    return { id_usuario: usuario.id_usuario, username: usuario.username, roles: filas.map((f) => f.nombre) };
  }
}
