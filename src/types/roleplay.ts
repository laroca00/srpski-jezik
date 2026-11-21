/**
 * Rol yapma sahneleri: dallanan diyalog ağacı. Karşıdaki kişi konuşur,
 * öğrenci 2-3 seçenekten birini seçer. Uygun (`good`) seçenek bir sonraki
 * düğüme götürür; aynı düğümde iki uygun seçenek farklı dallara gidebilir.
 * Yanlış (`wrong`: bağlamda cevap değil) ya da kaba (`rude`) seçenek ilerletmez:
 * kibar bir geri bildirim gösterilir ve öğrenci aynı düğümde yeniden seçer.
 * Böylece her yol bir sona ulaşır; ölü uç olamaz (bkz. utils/roleplay).
 *
 * Sırpça metin yalnızca Latin yazımıyla tutulur (Kiril gösterim anında türetilir).
 */

export interface RoleplayText {
  serbian: string;
  turkish: string;
  english: string;
}

export type RoleplayChoice =
  | (RoleplayText & { kind: 'good'; next: string })
  | (RoleplayText & { kind: 'wrong' | 'rude'; feedbackTr: string; feedbackEn: string });

export interface RoleplayNode {
  id: string;
  /** Karşıdaki kişinin repliği. */
  line: RoleplayText;
  /** Öğrencinin seçenekleri; boşsa sahne burada biter. Ekranda karıştırılır. */
  choices: RoleplayChoice[];
}

export interface RoleplayScene {
  id: string;
  titleTr: string;
  titleEn: string;
  /** Sahne: kim, nerede ("Bir kafedesin, garson masana geliyor"). */
  sceneTr: string;
  sceneEn: string;
  /** Karşıdaki kişinin rolü, konuşma balonunun etiketi ("Garson"). */
  otherTr: string;
  otherEn: string;
  /** Ionicons adı. */
  icon: string;
  /** İlk düğümün kimliği. */
  start: string;
  nodes: RoleplayNode[];
}
