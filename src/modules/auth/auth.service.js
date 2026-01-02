import { hashPassword, comparePassword } from "../../utils/hash.js";
import { users } from "../../db/schema.js"; 

export default class AuthService {
  constructor(db, jwt) {
    this.db = db; 
    this.jwt = jwt;
  }

  async register(data) {
    const hashed = await hashPassword(data.password);

    await this.db.insert(users).values({
      name: data.name,
      email: data.email,
      password: hashed,
    });

    return await this.db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, data.email)
    });
  }

  async login(req, data) {
    const user = await this.db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, data.email),
    });

    if (!user) throw new Error("Email not found");

    const match = await comparePassword(data.password, user.password);
    if (!match) throw new Error("Wrong password");

    // Ambil host dari request
    const rawHost = req.headers.host;
    const host = rawHost.replace(/:\d+$/, ""); 

    // Sign the JWT payload
    const tokenPayload = {
      id: user.id,
      email: user.email,      
      iss: host,      
    };

    const token = this.jwt.sign(tokenPayload, { expiresIn: '1d' });

    return { token, user };
  }
}