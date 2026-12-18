export class UserService {
  constructor(pool) {
    this.pool = pool;
  }

  async getUsers() {
    const [rows] = await this.pool.query(
      'SELECT id, first_name, last_name, email, dni FROM usuarios ORDER BY id'
    );
    return rows;
  }

  async getUserById(id) {
    const [rows] = await this.pool.query(
      'SELECT id, first_name, last_name, email, dni FROM usuarios WHERE id = ?',
      [id]
    );
    return rows[0] ?? null;
  }

  async createUser({ first_name, last_name, email, dni }) {
    const [result] = await this.pool.query(
      'INSERT INTO usuarios (first_name, last_name, email, dni) VALUES (?, ?, ?, ?)',
      [first_name, last_name, email, dni]
    );
    return { id: result.insertId, first_name, last_name, email, dni };
  }

  async updateUser(id, { first_name, last_name, email, dni }) {
    const [result] = await this.pool.query(
      'UPDATE usuarios SET first_name = ?, last_name = ?, email = ?, dni = ? WHERE id = ?',
      [first_name, last_name, email, dni, id]
    );
    if (result.affectedRows === 0) {
      return null;
    }
    return { id, first_name, last_name, email, dni };
  }

  async deleteUser(id) {
    const [result] = await this.pool.query('DELETE FROM usuarios WHERE id = ?', [id]);
    return result.affectedRows === 1;
  }
}
