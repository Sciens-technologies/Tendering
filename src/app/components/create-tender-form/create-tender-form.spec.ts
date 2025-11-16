import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateTenderForm } from './create-tender-form';

describe('CreateTenderForm', () => {
  let component: CreateTenderForm;
  let fixture: ComponentFixture<CreateTenderForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateTenderForm]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateTenderForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
