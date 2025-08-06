// src/services/achievementService.js
import { listMinis } from './miniService';

// Cada conquista tem um id, título, descrição e uma função que recebe a quantidade total de minis
export const ACHIEVEMENTS = [
  {
    id: 'first_mini',
    title: 'Primeira Mini',
    description: 'Adicione sua primeira miniatura',
    check: count => count >= 1,
  },
  {
    id: 'ten_minis',
    title: 'Coleção Crescente',
    description: 'Adicione 10 miniaturas',
    check: count => count >= 10,
  },
  {
    id: 'fifty_minis',
    title: 'Veterano',
    description: 'Adicione 50 miniaturas',
    check: count => count >= 50,
  },
  // … outras regras aqui
];

// Função que retorna o status de cada conquista para um usuário
export async function getAchievementsStatus(ownerUid) {
  const minis = await listMinis(ownerUid);
  const total = minis.length;
  return ACHIEVEMENTS.map(a => ({
    id: a.id,
    title: a.title,
    description: a.description,
    unlocked: a.check(total),
  }));
}
