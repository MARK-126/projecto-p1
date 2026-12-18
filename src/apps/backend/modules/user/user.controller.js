const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DNI_REGEX = /^\d{7,8}$/;

function validarUsuario(body) {
  const datos = {
    first_name: String(body?.first_name ?? '').trim(),
    last_name: String(body?.last_name ?? '').trim(),
    email: String(body?.email ?? '').trim().toLowerCase(),
    dni: String(body?.dni ?? '').trim(),
  };

  if (!datos.first_name || !datos.last_name || !datos.email || !datos.dni) {
    return { error: 'Todos los campos son obligatorios' };
  }
  if (datos.first_name.length > 45 || datos.last_name.length > 45) {
    return { error: 'Nombre y apellido admiten hasta 45 caracteres' };
  }
  if (datos.email.length > 100 || !EMAIL_REGEX.test(datos.email)) {
    return { error: 'El email no es válido' };
  }
  if (!DNI_REGEX.test(datos.dni)) {
    return { error: 'El DNI debe tener 7 u 8 dígitos, sin puntos' };
  }
  return { datos };
}

function parsearId(valor) {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function responderError(res, error) {
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Ya existe un usuario con ese email o DNI' });
  }
  console.error(error);
  return res.status(500).json({ error: 'Error interno del servidor' });
}

export class UserController {
  constructor(userService) {
    this.userService = userService;
  }

  async getUsers(req, res) {
    try {
      const usuarios = await this.userService.getUsers();
      res.status(200).json(usuarios);
    } catch (error) {
      responderError(res, error);
    }
  }

  async createUser(req, res) {
    const { datos, error } = validarUsuario(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    try {
      const usuarioCreado = await this.userService.createUser(datos);
      res.status(201).json(usuarioCreado);
    } catch (error) {
      responderError(res, error);
    }
  }

  async updateUser(req, res) {
    const id = parsearId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const { datos, error } = validarUsuario(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    try {
      const usuarioActualizado = await this.userService.updateUser(id, datos);
      if (!usuarioActualizado) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
      res.status(200).json({ message: 'Usuario actualizado', usuario: usuarioActualizado });
    } catch (error) {
      responderError(res, error);
    }
  }

  async patchUser(req, res) {
    const id = parsearId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    try {
      const usuarioActual = await this.userService.getUserById(id);
      if (!usuarioActual) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }

      const { datos, error } = validarUsuario({ ...usuarioActual, ...req.body });
      if (error) {
        return res.status(400).json({ error });
      }

      const usuarioActualizado = await this.userService.updateUser(id, datos);
      res.status(200).json({ message: 'Usuario actualizado', usuario: usuarioActualizado });
    } catch (error) {
      responderError(res, error);
    }
  }

  async deleteUser(req, res) {
    const id = parsearId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    try {
      const eliminado = await this.userService.deleteUser(id);
      if (!eliminado) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
      res.status(200).json({ message: 'Usuario eliminado' });
    } catch (error) {
      responderError(res, error);
    }
  }
}
