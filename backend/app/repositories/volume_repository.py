from sqlalchemy.orm import Session

from app.models.volume import Volume


class VolumeRepository:
    @staticmethod
    def create(db: Session, volume: Volume) -> Volume:
        db.add(volume)
        db.commit()
        db.refresh(volume)
        return volume

    @staticmethod
    def get_by_id(db: Session, volume_id: str) -> Volume | None:
        return db.query(Volume).filter(Volume.id == volume_id).first()
