import { prisma } from "@/lib/prisma";

export const likeRepository = {
  find(recordId: string, memberId: string) {
    return prisma.recordLike.findUnique({ where: { recordId_memberId: { recordId, memberId } } });
  },
  count(recordId: string) {
    return prisma.recordLike.count({ where: { recordId } });
  },
  create(recordId: string, memberId: string) {
    return prisma.recordLike.create({ data: { id: crypto.randomUUID(), recordId, memberId } });
  },
  delete(recordId: string, memberId: string) {
    return prisma.recordLike.delete({ where: { recordId_memberId: { recordId, memberId } } });
  },
};
