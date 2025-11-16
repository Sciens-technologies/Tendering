import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TenderDetailsModal } from './tender-details-modal';

describe('TenderDetailsModal', () => {
  let component: TenderDetailsModal;
  let fixture: ComponentFixture<TenderDetailsModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TenderDetailsModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TenderDetailsModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
