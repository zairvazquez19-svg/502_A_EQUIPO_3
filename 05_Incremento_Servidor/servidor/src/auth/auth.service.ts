import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hashSync } from 'bcryptjs';
import { pool } from '../bd';

// Hash de relleno: se compara aun si el correo no existe, para no revelar cuál de los dos falló.
const HASH_RELLENO = hashSync('relleno-sin-usuario', 10);
const MENSAJE = 'Correo o contraseña incorrectos';

@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  async entrar(correo: unknown, contrasena: unknown) {
    if (typeof correo !== 'string' || typeof contrasena !== 'string') throw new UnauthorizedException(MENSAJE);
    const { rows } = await pool.query('SELECT id, nombre, rol, campus, matricula, hash FROM usuario WHERE correo = $1', [correo.trim().toLowerCase()]);
    const u = rows[0];
    const ok = await compare(contrasena, u?.hash ?? HASH_RELLENO);
    if (!u || !ok) throw new UnauthorizedException(MENSAJE);
    const token = await this.jwt.signAsync({ sub: u.id });
    return { token, usuario: { nombre: u.nombre, rol: u.rol, campus: u.campus, matricula: u.matricula } };
  }
}
