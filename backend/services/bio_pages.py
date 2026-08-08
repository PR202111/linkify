import html as html_escape
from datetime import datetime, timedelta
from urllib.parse import quote as url_quote

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from models import BioPage, BioLink, Link, LinkType, User
from models.bio_page import Theme as ModelTheme
from schemas.bio import (
    BioLinkCreate,
    BioLinkUpdate,
    BioPageCreate,
    BioPageUpdate,
)
from utils.shortner import generate_unique_short_code
from utils.expiration import resolve_expiration


class BioService:

    # ---------------------------- serialization ----------------------------
    @staticmethod
    def _serialize_bio_link(bio_link: BioLink) -> dict:
        return {
            "id": bio_link.id,
            "display_alias": bio_link.display_alias,
            "destination_url": bio_link.destination_url,
            "position": bio_link.position,
            "icon": bio_link.icon,
            "created_at": bio_link.created_at,
            "updated_at": bio_link.updated_at,
        }

    @staticmethod
    def _serialize_bio_page(bio_page: BioPage) -> dict:
        theme = bio_page.theme
        theme_value = theme.value if hasattr(theme, "value") else str(theme)

        return {
            "id": bio_page.id,
            "title": bio_page.title,
            "description": bio_page.description,
            "profile_image_url": bio_page.profile_image_url,
            "theme": theme_value,
            "accent_color": bio_page.accent_color,
            "link_style": bio_page.link_style,
            "wallpaper_url": bio_page.wallpaper_url,
            "photo_shape": bio_page.photo_shape,
            "photo_size": bio_page.photo_size,
            "photo_border": bio_page.photo_border,
            "photo_shadow": bio_page.photo_shadow,
            "font_family": bio_page.font_family,
            "name_size": bio_page.name_size,
            "description_size": bio_page.description_size,
            "link_size": bio_page.link_size,
            "name_weight": bio_page.name_weight,
            "description_weight": bio_page.description_weight,
            "link_spacing": bio_page.link_spacing,
            "title_padding": bio_page.title_padding,
            "description_padding": bio_page.description_padding,
            "first_link_padding": bio_page.first_link_padding,
            "top_padding": bio_page.top_padding,
            "background_type": bio_page.background_type,
            "background_color": bio_page.background_color,
            "background_color_2": bio_page.background_color_2,
            "link_color": bio_page.link_color,
            "content_width": bio_page.content_width,
            "content_alignment": bio_page.content_alignment,
            "root_link_id": bio_page.root_link_id,
            "shortened_link": (
                bio_page.root_link.shortened_link
                if bio_page.root_link is not None
                else None
            ),
            "expiration_date": (
                bio_page.root_link.expiration_date
                if bio_page.root_link is not None
                else None
            ),
            "created_at": bio_page.created_at,
            "updated_at": bio_page.updated_at,
            "links": [
                BioService._serialize_bio_link(link)
                for link in bio_page.bio_links
            ],
        }

    # ---------------------------- pages ----------------------------
    @staticmethod
    def create_bio_page(db: Session, current_user: User, bio_data: BioPageCreate):

        max_linktrees = 5 if current_user.is_premium_user else 1

        if current_user.number_of_linktrees >= max_linktrees:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Linktree limit reached",
            )

        if bio_data.custom_alias:
            alias = bio_data.custom_alias

            existing = (
                db.query(Link)
                .filter(Link.shortened_link == alias)
                .first()
            )

            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Alias already exists",
                )
        else:
            alias = generate_unique_short_code(db)

        root_link = Link(
            user_id=current_user.id,
            original_link="__BIO_PAGE__",
            shortened_link=alias,
            link_type=LinkType.BIO_ROOT,
            expiration_date=resolve_expiration(
                current_user.is_premium_user,
                bio_data.expiration_date,
            ),
        )

        db.add(root_link)
        db.flush()

        bio_page = BioPage(
            user_id=current_user.id,
            root_link_id=root_link.id,
            title=bio_data.title,
            description=bio_data.description,
            profile_image_url=str(bio_data.profile_image_url) if bio_data.profile_image_url else None,
            theme=ModelTheme(bio_data.theme.value),
            accent_color=bio_data.accent_color or "indigo",
            link_style=bio_data.link_style or "brand",
            wallpaper_url=bio_data.wallpaper_url,
            photo_shape=bio_data.photo_shape or "circle",
            photo_size=bio_data.photo_size or 96,
            photo_border=bio_data.photo_border or 3,
            photo_shadow=bio_data.photo_shadow or 20,
            font_family=bio_data.font_family or "system",
            name_size=bio_data.name_size or 24,
            description_size=bio_data.description_size or 15,
            link_size=bio_data.link_size or 15,
            name_weight=bio_data.name_weight,
            description_weight=bio_data.description_weight,
            link_spacing=bio_data.link_spacing or 12,
            title_padding=bio_data.title_padding or 18,
            description_padding=bio_data.description_padding or 10,
            first_link_padding=bio_data.first_link_padding or 28,
            top_padding=bio_data.top_padding or 48,
            background_type=bio_data.background_type or "gradient",
            background_color=bio_data.background_color,
            background_color_2=bio_data.background_color_2,
            link_color=bio_data.link_color,
            content_width=bio_data.content_width or 420,
            content_alignment=bio_data.content_alignment or "center",
        )

        db.add(bio_page)

        current_user.number_of_linktrees += 1

        db.commit()

        db.refresh(root_link)
        db.refresh(bio_page)

        return BioService._serialize_bio_page(bio_page)

    @staticmethod
    def get_my_bio_pages(
        db: Session,
        current_user: User,
    ):
        pages = (
            db.query(BioPage)
            .filter(BioPage.user_id == current_user.id)
            .order_by(BioPage.updated_at.desc())
            .all()
        )

        return [BioService._serialize_bio_page(page) for page in pages]

    @staticmethod
    def get_bio_page(
        db: Session,
        current_user: User,
        bio_page_id: int,
    ):
        bio_page = (
            db.query(BioPage)
            .filter(
                BioPage.id == bio_page_id,
                BioPage.user_id == current_user.id,
            )
            .first()
        )

        if not bio_page:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Bio page not found",
            )

        return BioService._serialize_bio_page(bio_page)

    @staticmethod
    def update_bio_page(
        db: Session,
        current_user: User,
        bio_page_id: int,
        data: BioPageUpdate,
    ):
        bio_page = (
            db.query(BioPage)
            .filter(
                BioPage.id == bio_page_id,
                BioPage.user_id == current_user.id,
            )
            .first()
        )

        if not bio_page:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Bio page not found",
            )

        update_data = data.model_dump(exclude_unset=True)

        if "profile_image_url" in update_data and update_data["profile_image_url"]:
            update_data["profile_image_url"] = str(update_data["profile_image_url"])

        if "theme" in update_data and update_data["theme"] is not None:
            update_data["theme"] = ModelTheme(update_data["theme"])

        if "expiration_date" in update_data and bio_page.root_link is not None:
            bio_page.root_link.expiration_date = resolve_expiration(
                current_user.is_premium_user,
                update_data.pop("expiration_date"),
            )

        for key, value in update_data.items():
            setattr(bio_page, key, value)

        db.commit()
        db.refresh(bio_page)

        return BioService._serialize_bio_page(bio_page)

    @staticmethod
    def delete_bio_page(
        db: Session,
        current_user: User,
        bio_page_id: int,
    ):
        bio_page = (
            db.query(BioPage)
            .filter(
                BioPage.id == bio_page_id,
                BioPage.user_id == current_user.id,
            )
            .first()
        )

        if not bio_page:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Bio page not found",
            )

        root_link = bio_page.root_link

        db.delete(bio_page)
        if root_link:
            db.delete(root_link)

        current_user.number_of_linktrees = max(
            0,
            current_user.number_of_linktrees - 1,
        )

        db.commit()

        return {"message": "Deleted successfully"}

    # ---------------------------- links ----------------------------
    @staticmethod
    def get_bio_link(
        db: Session,
        current_user: User,
        bio_link_id: int,
    ):
        bio_link = (
            db.query(BioLink)
            .join(BioPage)
            .filter(
                BioLink.id == bio_link_id,
                BioPage.user_id == current_user.id,
            )
            .first()
        )

        if not bio_link:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Bio link not found",
            )

        return bio_link

    @staticmethod
    def create_bio_link(
        db: Session,
        current_user: User,
        bio_page_id: int,
        data: BioLinkCreate,
    ):
        bio_page = (
            db.query(BioPage)
            .filter(
                BioPage.id == bio_page_id,
                BioPage.user_id == current_user.id,
            )
            .first()
        )

        if not bio_page:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Bio page not found",
            )

        max_links = 20 if current_user.is_premium_user else 5

        if len(bio_page.bio_links) >= max_links:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Maximum bio links reached",
            )

        bio_link = BioLink(
            bio_page_id=bio_page.id,
            destination_url=str(data.destination_url),
            display_alias=data.display_alias,
            position=data.position,
        )

        db.add(bio_link)
        db.commit()
        db.refresh(bio_link)

        return BioService._serialize_bio_link(bio_link)

    @staticmethod
    def update_bio_link(
        db: Session,
        current_user: User,
        bio_link_id: int,
        data: BioLinkUpdate,
    ):
        bio_link = (
            db.query(BioLink)
            .join(BioPage)
            .filter(
                BioLink.id == bio_link_id,
                BioPage.user_id == current_user.id,
            )
            .first()
        )

        if not bio_link:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Bio link not found",
            )

        update_data = data.model_dump(exclude_unset=True)

        for key, value in update_data.items():
            if key == "destination_url" and value:
                value = str(value)
            setattr(bio_link, key, value)

        db.commit()
        db.refresh(bio_link)

        return BioService._serialize_bio_link(bio_link)

    @staticmethod
    def delete_bio_link(
        db: Session,
        current_user: User,
        bio_link_id: int,
    ):
        bio_link = (
            db.query(BioLink)
            .join(BioPage)
            .filter(
                BioLink.id == bio_link_id,
                BioPage.user_id == current_user.id,
            )
            .first()
        )

        if not bio_link:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Bio link not found",
            )

        db.delete(bio_link)
        db.commit()

        return {"message": "Bio link deleted successfully"}

    # ---------------------------- public render ----------------------------
    @staticmethod
    def get_public_bio_page(db: Session, link: Link):
        bio_page = (
            db.query(BioPage)
            .filter(BioPage.root_link_id == link.id)
            .first()
        )

        if not bio_page:
            raise HTTPException(
                status_code=404,
                detail="Bio page not found",
            )

        return bio_page

    @staticmethod
    def render_bio_page_html(bio_page: BioPage) -> str:
        theme_value = (
            bio_page.theme.value
            if hasattr(bio_page.theme, "value")
            else str(bio_page.theme)
        )
        dark = theme_value == "dark"

        accent = (bio_page.accent_color or "indigo").lower()
        if accent not in BioService.ACCENTS:
            accent = "indigo"
        accent_1, accent_2 = BioService.ACCENTS[accent]

        link_style = (bio_page.link_style or "brand").lower()
        if link_style not in BioService.LINK_STYLES:
            link_style = "brand"

        profile = ""
        if bio_page.profile_image_url:
            proxy_src = "/api/media?url=" + url_quote(
                bio_page.profile_image_url,
                safe="",
            )
            profile = (
                '<div class="avatar-wrap">'
                '<img class="profile" src="{src}" alt="Profile" onerror="this.style.display=\'none\'" />'
                "</div>"
            ).format(src=proxy_src)

        title = html_escape.escape(bio_page.title)
        description = (
            f'<p class="desc">{html_escape.escape(bio_page.description)}</p>'
            if bio_page.description
            else ""
        )

        if not bio_page.bio_links:
            links_html = '<p class="empty">No links here yet.</p>'
        else:
            rendered = []
            for link in bio_page.bio_links:
                icon_html = ""
                if link.icon:
                    icon_html = '<span class="link-icon">{}</span>'.format(
                        html_escape.escape(link.icon)
                    )
                rendered.append(
                    '<a class="bio-link" href="{href}" target="_blank" rel="noopener noreferrer">'
                    '{icon}'
                    '<span class="label">{label}</span>'
                    '<span class="arrow">→</span>'
                    "</a>".format(
                        href=html_escape.escape(link.destination_url, quote=True),
                        icon=icon_html,
                        label=html_escape.escape(link.display_alias),
                    )
                )
            links_html = "\n".join(rendered)

        handle = ""
        if bio_page.root_link is not None:
            handle = html_escape.escape(bio_page.root_link.shortened_link)

        wallpaper_css = ""
        if bio_page.wallpaper_url:
            proxy_src = "/api/media?url=" + url_quote(
                bio_page.wallpaper_url,
                safe="",
            )
            if dark:
                scrim_a, scrim_b = "rgba(19,19,34,0.74)", "rgba(11,11,20,0.48)"
            else:
                scrim_a, scrim_b = "rgba(248,250,252,0.46)", "rgba(248,250,252,0.20)"
            wallpaper_css = (
                "body { "
                f"background-image: linear-gradient({scrim_a},{scrim_b}), url('{proxy_src}') !important; "
                "background-size: cover !important; background-position: center !important; "
                "background-attachment: fixed !important; "
                "}"
            )

        custom_css = BioService._custom_css(bio_page)

        theme_class = " dark" if dark else ""

        return BIO_PAGE_TEMPLATE.format(
            title=title,
            handle=handle,
            theme_class=theme_class,
            profile=profile,
            description=description,
            links=links_html,
            accent1=accent_1,
            accent2=accent_2,
            link_style=link_style,
            wallpaper_css=wallpaper_css,
            custom_css=custom_css,
            year=datetime.utcnow().year,
        )

    FONTS = {
        "system": "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        "inter": "'Inter', sans-serif",
        "serif": "Georgia, 'Times New Roman', serif",
        "mono": "'SF Mono', 'JetBrains Mono', Menlo, monospace",
        "display": "'Poppins', sans-serif",
        "handwritten": "'Dancing Script', cursive",
        "futuristic": "'Orbitron', sans-serif",
        "minimalist": "'Space Grotesk', sans-serif",
    }

    PHOTO_SHAPES = {"circle": "50%", "rounded": "16px", "square": "8px"}

    ACCENTS = {
        "indigo": ("#6366f1", "#8b5cf6"),
        "violet": ("#8b5cf6", "#d946ef"),
        "pink": ("#ec4899", "#f472b6"),
        "rose": ("#f43f5e", "#fb7185"),
        "emerald": ("#10b981", "#14b8a6"),
        "amber": ("#f59e0b", "#ef4444"),
        "sky": ("#0ea5e9", "#6366f1"),
        "slate": ("#475569", "#64748b"),
        "fuchsia": ("#d946ef", "#ec4899"),
        "orange": ("#f97316", "#eab308"),
        "lime": ("#84cc16", "#16a34a"),
        "teal": ("#14b8a6", "#0d9488"),
        "cyan": ("#06b6d1", "#0ea5e9"),
        "blue": ("#3b82f6", "#06b6d1"),
        "yellow": ("#eab308", "#f97316"),
    }

    LINK_STYLES = {"brand", "rounded", "outline", "solid"}

    ALIGN_MAP = {"left": "flex-start", "center": "center", "right": "flex-end"}

    @staticmethod
    def _custom_css(bio_page) -> str:
        font = (bio_page.font_family or "system").lower()
        if font not in BioService.FONTS:
            font = "system"
        font_stack = BioService.FONTS[font]

        shape = (bio_page.photo_shape or "circle").lower()
        shape_val = BioService.PHOTO_SHAPES.get(shape, "50%")

        photo_px = bio_page.photo_size or 96
        photo_border = bio_page.photo_border or 3
        photo_shadow = bio_page.photo_shadow or 20

        name_size = bio_page.name_size or 24
        desc_size = bio_page.description_size or 15
        link_size = bio_page.link_size or 15
        link_spacing = bio_page.link_spacing or 12
        title_padding = bio_page.title_padding or 18
        desc_padding = bio_page.description_padding or 10
        first_link_padding = bio_page.first_link_padding or 28
        top_padding = bio_page.top_padding or 48

        align = (bio_page.content_alignment or "center").lower()
        justify = BioService.ALIGN_MAP.get(align, "center")

        width = bio_page.content_width or 420

        rules = [
            f"body{{font-family:{font_stack};align-items:{justify};justify-content:flex-start;padding-top:{top_padding}px;}}",
            f".page{{max-width:{width}px;text-align:{align};}}",
            f".profile{{width:{photo_px}px;height:{photo_px}px;border-radius:{shape_val};",
        ]

        rules[-1] += f"border:{photo_border}px solid var(--card);"
        if photo_shadow > 0:
            rules[-1] += f"box-shadow:0 0 {photo_shadow}px rgba(0,0,0,0.25);"
        else:
            rules[-1] += "box-shadow:0 10px 30px rgba(99,102,241,0.35);"

        rules[-1] += "}"

        bg_type = (bio_page.background_type or "gradient").lower()
        if bg_type == "gradient" and bio_page.background_color and bio_page.background_color_2:
            rules.append(
                f"body{{background-image:linear-gradient(135deg,{bio_page.background_color},{bio_page.background_color_2}) !important;}}"
            )
        elif bg_type == "solid" and bio_page.background_color:
            rules.append(f"body{{background-color:{bio_page.background_color} !important;}}")

        if bio_page.link_color and bio_page.link_style != "brand":
            rules.append(
                f"body[data-links] .bio-link,body[data-links] .bio-link .arrow{{color:{bio_page.link_color};}}"
            )

        rules.append(f"h1{{margin-top:{title_padding}px;font-size:{name_size}px;font-weight:{bio_page.name_weight};}}")
        rules.append(f".desc{{margin-top:{desc_padding}px;font-size:{desc_size}px;font-weight:{bio_page.description_weight};}}")
        rules.append(f".bio-link{{font-size:{link_size}px;}}")
        rules.append(f".links{{margin-top:{first_link_padding}px;gap:{link_spacing}px;}}")
        rules.append(f".link-icon{{margin-right:6px;font-size:{link_size}px;}}")

        return "\n".join(rules)


BIO_PAGE_TEMPLATE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>{title} · Linkify</title>
<style>
  * {{ margin: 0; padding: 0; box-sizing: border-box; }}
  :root {{
    --bg: #f8fafc;
    --card: #ffffff;
    --text: #111827;
    --muted: #6b7280;
    --accent: {accent1};
    --accent2: {accent2};
    --border: #e5e7eb;
    --shadow: 0 8px 30px rgba(99, 102, 241, 0.12);
    --glow: color-mix(in srgb, {accent1} 16%, transparent);
  }}
  body.dark {{
    --bg: #0b0b14;
    --card: #181825;
    --text: #f3f4f6;
    --muted: #9ca3af;
    --accent: {accent1};
    --accent2: {accent2};
    --border: rgba(255,255,255,0.1);
    --shadow: 0 8px 30px rgba(0,0,0,0.4);
    --glow: color-mix(in srgb, {accent1} 22%, transparent);
  }}
  body {{
    background:
      radial-gradient(ellipse 80% 50% at 50% -20%, var(--glow) 0%, transparent 70%),
      var(--bg);
    min-height: 100vh;
    color: var(--text);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px 20px 24px;
  }}
  {wallpaper_css}
  .page {{ width: 100%; max-width: 420px; text-align: center; }}
  .handle {{ display:inline-block; margin-bottom: 20px; padding: 5px 16px; border-radius: 999px; font-size: 13px; font-weight: 600; color: var(--muted); border: 1px solid var(--border); background: var(--card); }}
  .avatar-wrap {{ display: flex; justify-content: center; margin-bottom: 0; }}
  .profile {{ width: 96px; height: 96px; border-radius: 50%; object-fit: cover; display: block; box-shadow: 0 10px 30px rgba(99,102,241,0.35); border: 3px solid var(--card); }}
  h1 {{ margin-top: 18px; font-size: 24px; font-weight: 700; letter-spacing: -0.02em; }}
  .desc {{ margin-top: 10px; font-size: 15px; line-height: 1.6; color: var(--muted); }}
  .links {{ margin-top: 28px; display: flex; flex-direction: column; gap: 12px; }}
  .bio-link {{
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 16px; text-decoration: none; font-weight: 600; font-size: 15px;
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }}
  .bio-link:hover {{ transform: translateY(-2px); }}
  .bio-link .arrow {{ font-size: 18px; }}
  body[data-links="brand"] .bio-link {{
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    color: #fff; border-radius: 14px;
    box-shadow: 0 8px 26px color-mix(in srgb, {accent1} 35%, transparent);
  }}
  body[data-links="brand"] .bio-link:hover {{ box-shadow: 0 12px 32px color-mix(in srgb, {accent1} 45%, transparent); }}
  body[data-links="rounded"] .bio-link {{
    background: var(--card); color: var(--text); border-radius: 999px;
    border: 1px solid var(--border); box-shadow: var(--shadow);
  }}
  body[data-links="rounded"] .bio-link .arrow {{ color: var(--accent); }}
  body[data-links="outline"] .bio-link {{
    background: transparent; color: var(--accent); border-radius: 14px;
    border: 2px solid color-mix(in srgb, {accent1} 50%, transparent);
  }}
  body[data-links="outline"] .bio-link .arrow {{ color: var(--accent); }}
  body[data-links="solid"] .bio-link {{
    background: var(--card); color: var(--text); border-radius: 14px;
    border: 1px solid var(--border);
  }}
  body[data-links="solid"] .bio-link .arrow {{ color: var(--text); }}
  .empty {{ margin-top: 28px; color: var(--muted); font-size: 14px; }}
  footer {{ margin-top: 40px; font-size: 12px; color: var(--muted); }}
  footer a {{ color: var(--accent); text-decoration: none; }}
  {custom_css}
</style>
</head>
<body class="{theme_class}" data-links="{link_style}">
  <div class="page">
    <span class="handle">@{handle}</span>
    {profile}
    <h1>{title}</h1>
    {description}
    <div class="links">
      {links}
    </div>
    <footer>Powered by <a href="/">Linkify</a> · © {year}</footer>
  </div>
</body>
</html>"""
