export default class UserService {
  constructor(db) {
    this.db = db; 
  }

  async getProfile(id) {
    return await this.db.query.users.findFirst({
      where: (users, { eq }) => eq(users.id, id),
      columns: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });
  }
}