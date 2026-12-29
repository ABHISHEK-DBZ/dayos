from pydantic import BaseModel as PydanticBaseModel

class BaseModel(PydanticBaseModel):
    class Config:
        orm_mode = True
        from_attributes = True

    @classmethod
    def model_validate(cls, obj, **kwargs):
        if hasattr(PydanticBaseModel, "model_validate"):
            return super().model_validate(obj, **kwargs)
        return cls.from_orm(obj)

    def model_dump(self, **kwargs):
        if hasattr(super(), "model_dump"):
            return super().model_dump(**kwargs)
        return self.dict(**kwargs)

