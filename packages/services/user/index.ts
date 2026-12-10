import { db, eq } from "@repo/database";
import { user as usersTable } from "@repo/database/models/auth"; // Better auth schema update ke acc

class UserService {
  // Helper: Email se user fetch karne ke liye (if needed for app logic)
  public async getUserByEmail(email: string) {
    const result = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email));
      
    if (!result || result.length === 0) return null;
    return result[0];
  }

  // Helper: ID se user info fetch karne ke liye (tRPC context / dashboard profile display ke liye)
  public async getUserInfoById(id: string) {
    const user = await db
      .select({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
        image: usersTable.image,
      })
      .from(usersTable)
      .where(eq(usersTable.id, id));

    if (!user || user.length === 0) throw new Error(`User with Id: ${id} does not exist`);

    return user[0];
  }
}

export default UserService;