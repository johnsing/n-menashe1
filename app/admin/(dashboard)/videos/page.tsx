import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FiExternalLink, FiTrash2 } from "react-icons/fi";

import AddVideoForm from "@/features/admin/components/AddVideoForm";
import ConfirmForm from "@/features/admin/components/ConfirmForm";
import { deleteVideoAction } from "@/features/admin/actions";
import { listAdminVideos } from "@/features/admin/lib/admin-data";
import { requireAdmin } from "@/features/admin/lib/auth";
import { adminConfigStatus } from "@/features/admin/lib/config";
import { formatAdminDate } from "@/features/admin/lib/format";
import { getAdminI18n } from "@/features/admin/lib/i18n";
import { formatAdminMessage } from "@/features/admin/lib/messages";
import {
  thumbnailUrl,
  videoPath,
} from "@/features/videos/lib/video-data";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { title: t("meta.videos") };
}

interface AdminVideosPageProps {
  searchParams: Promise<{
    deleted?: string | string[];
    error?: string | string[];
  }>;
}

export default async function AdminVideosPage({
  searchParams,
}: AdminVideosPageProps) {
  await requireAdmin();
  const { locale, t } = await getAdminI18n();

  const params = await searchParams;
  const deleted = Array.isArray(params.deleted)
    ? params.deleted[0]
    : params.deleted;
  const error = Array.isArray(params.error)
    ? params.error[0]
    : params.error;

  const config = adminConfigStatus();
  const videos = await listAdminVideos().catch(() => null);

  const countLabel = videos
    ? formatAdminMessage(
        t(
          videos.length === 1
            ? "videos.countOne"
            : "videos.countMany",
        ),
        { count: videos.length },
      )
    : t("common.notAvailable");

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="admin-kicker">{t("videos.kicker")}</p>
          <h1>{t("videos.title")}</h1>
          <p className="admin-lede">{t("videos.lede")}</p>
        </div>
        <span className="admin-count">{countLabel}</span>
      </header>

      {deleted ? (
        <p className="admin-alert admin-alert-success" role="status">
          {t("videos.deleted")}
        </p>
      ) : null}

      {error ? (
        <p className="admin-alert admin-alert-error" role="alert">
          {t("videos.error")}
        </p>
      ) : null}

      <section className="admin-card" aria-labelledby="admin-add-video-title">
        <div className="admin-card-head">
          <div>
            <p className="admin-kicker">{t("videos.add.kicker")}</p>
            <h2 id="admin-add-video-title">
              {t("videos.add.title")}
            </h2>
          </div>
        </div>

        {config.serviceRole ? (
          <AddVideoForm locale={locale} />
        ) : (
          <p className="admin-alert admin-alert-warning" role="alert">
            {t("videos.add.missing")}
          </p>
        )}
      </section>

      <section className="admin-card" aria-labelledby="admin-video-list-title">
        <div className="admin-card-head">
          <div>
            <p className="admin-kicker">{t("videos.list.kicker")}</p>
            <h2 id="admin-video-list-title">
              {t("videos.list.title")}
            </h2>
          </div>
          <Link href="/videos" className="admin-text-link">
            {t("videos.list.public")}
          </Link>
        </div>

        {!videos ? (
          <p className="admin-alert admin-alert-warning" role="alert">
            {t("videos.list.error")}
          </p>
        ) : videos.length === 0 ? (
          <p className="admin-empty">{t("videos.list.empty")}</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{t("videos.table.video")}</th>
                  <th scope="col">{t("videos.table.category")}</th>
                  <th scope="col">{t("videos.table.added")}</th>
                  <th scope="col">
                    <span className="sr-only">
                      {t("videos.table.actions")}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {videos.map((video) => (
                  <tr key={video.id}>
                    <td>
                      <div className="admin-video-cell">
                        <Image
                          className="admin-thumb"
                          src={thumbnailUrl(video)}
                          alt=""
                          width={96}
                          height={54}
                          loading="lazy"
                        />
                        <div>
                          <p className="admin-video-title">{video.title}</p>
                          <p className="admin-hint">
                            <bdi dir="ltr">{video.id}</bdi>
                            {video.speaker ? ` · ${video.speaker}` : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>{video.category || "—"}</td>
                    <td>
                      {formatAdminDate(video.createdAt, locale)}
                    </td>
                    <td>
                      <div className="admin-actions">
                        <Link
                          href={videoPath(video)}
                          className="admin-icon-btn"
                          target="_blank"
                          rel="noreferrer"
                          aria-label={formatAdminMessage(
                            t("videos.viewAria"),
                            { title: video.title },
                          )}
                          title={t("videos.view")}
                        >
                          <FiExternalLink aria-hidden="true" />
                        </Link>

                        <ConfirmForm
                          action={deleteVideoAction}
                          message={formatAdminMessage(
                            t("videos.deleteConfirm"),
                            { title: video.title },
                          )}
                        >
                          <input
                            type="hidden"
                            name="id"
                            value={video.id}
                          />
                          <button
                            type="submit"
                            className="admin-icon-btn admin-danger"
                            aria-label={formatAdminMessage(
                              t("videos.deleteAria"),
                              { title: video.title },
                            )}
                            title={t("videos.delete")}
                          >
                            <FiTrash2 aria-hidden="true" />
                          </button>
                        </ConfirmForm>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
