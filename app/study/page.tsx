import { getDesign } from "@/features/design/get-design";
import { BaseGarden } from "@/features/study/gardens/base-garden";
import { BushGarden } from "@/features/study/gardens/bush-garden";
import type { GardenProps } from "@/features/study/gardens/garden-props";
import { NoteGarden } from "@/features/study/gardens/note-garden";
import { daysInMonth } from "@/features/study/date";
import { loadStudy } from "@/features/study/load-study";
import { buildMyProgress } from "@/features/study/my-progress";
import { periodEndDays } from "@/features/study/period";
import { buildRoomInfo } from "@/features/study/room-info";
import { buildSeason } from "@/features/study/season";

const GARDENS = { base: BaseGarden, note: NoteGarden, bush: BushGarden };

// 가입한 스터디의 꽃밭과 오늘 할 일을 보여주는 메인 화면입니다.
export default async function StudyPage() {
  const [{ me, study, members, problems, records, myRecords, plan, today }, design] =
    await Promise.all([loadStudy(), getDesign()]);
  const season = buildSeason({ study, members, problems, records, today, design });
  const props: GardenProps = {
    studyName: study.name,
    month: season.month,
    today: season.day,
    dayCount: daysInMonth(today),
    marks: periodEndDays(study, today),
    members: season.members,
    me: { id: me.githubId, name: me.displayName, isAdmin: me.role === "ADMIN" },
    progress: buildMyProgress({ study, problems, records: myRecords, today, plan }),
    room: buildRoomInfo({ study, members, today }),
  };

  const Garden = GARDENS[design];
  return <Garden key={design} {...props} />;
}
